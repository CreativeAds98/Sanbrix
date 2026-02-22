from datetime import date
from calendar import monthrange
import csv

from django.utils import timezone
from django.db import transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from .serializers import UserTaskSerializer
from rest_framework import generics
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import TaskMaster, UserTask
from .serializers import (
    UserTaskSerializer,
    MyTokenObtainPairSerializer,
)
from .permissions import IsAccountsUser, IsAccountsStaff
from .task_templates import ROLE_TASK_ACCESS


# ================= JWT LOGIN =================

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer


# ================= DUE DATE LOGIC =================

def calculate_due_date(task, year, month):
    if task.frequency == "DAILY":
        return timezone.now().date()

    if task.frequency == "WEEKLY" and task.default_due_weekday is not None:
        for d in range(1, monthrange(year, month)[1] + 1):
            dt = date(year, month, d)
            if dt.weekday() == task.default_due_weekday:
                return dt

    if task.default_due_day:
        last_day = monthrange(year, month)[1]
        return date(year, month, min(task.default_due_day, last_day))

    return date(year, month, monthrange(year, month)[1])


# ================= AUTO CREATE MONTHLY TASKS =================

@transaction.atomic
def create_monthly_tasks_for_user(user):
    # 1. Safety check: Exit if the user is not logged in
    if not user or user.is_anonymous:
        return

    today = timezone.now().date()
    year, month = today.year, today.month

    # 2. Safety check: Use getattr to prevent crash if 'role' field is missing
    user_role = getattr(user, 'role', None)
    allowed_tasks = ROLE_TASK_ACCESS.get(user_role, [])

    masters = TaskMaster.objects.filter(is_active=True)

    for task in masters:
        # 3. Logic check: If role has no tasks defined, skip
        if allowed_tasks != "ALL" and task.name not in allowed_tasks:
            continue

        UserTask.objects.get_or_create(
            assigned_to=user,
            task=task,
            year=year,
            month=month,
            defaults={
                "due_date": calculate_due_date(task, year, month),
            }
        )

# ================= TASK LIST (ACCOUNTS DASHBOARD) =================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def task_list(request):
    if request.user.is_authenticated:
        create_monthly_tasks_for_user(request.user)

    tasks = UserTask.objects.filter(
        assigned_to=request.user
    ).select_related("task")

    serializer = UserTaskSerializer(tasks, many=True)
    return Response(serializer.data)


# ================= UPDATE / COMPLETE TASK =================

@api_view(["PATCH"])
@permission_classes([ IsAuthenticated, IsAccountsStaff])
def update_task(request):
    task_id = request.data.get("task_id")

    task = get_object_or_404(
        UserTask,
        id=task_id,
        assigned_to=request.user
    )

    if "checked" in request.data:
        checked = request.data.get("checked")
        task.status = "COMPLETED" if checked else "PENDING"
        task.completed_at = timezone.now() if checked else None

    if "remarks" in request.data:
        task.remarks = request.data.get("remarks")

    task.save()
    return Response(UserTaskSerializer(task).data, status=status.HTTP_200_OK)


# ================= OVERDUE TASKS =================

@api_view(["GET"])
@permission_classes([IsAuthenticated, IsAccountsUser])
def overdue_tasks(request):
    today = timezone.now().date()

    overdue = UserTask.objects.filter(
        assigned_to=request.user,
        status="PENDING",
        due_date__lt=today
    ).select_related("task")

    data = [
        {
            "task": t.task.name if t.task else "Custom Task",
            "due_date": t.due_date,
            "frequency": t.task.frequency if t.task else "CUSTOM",
        }
        for t in overdue
    ]

    return Response(data)


# ================= EXPORT AUDIT REPORT (CSV) =================

@api_view(["GET"])
@permission_classes([IsAuthenticated, IsAccountsUser])
def export_audit_report(request):
    user = request.user

    month = int(request.GET.get("month", timezone.now().month))
    year = int(request.GET.get("year", timezone.now().year))

    tasks = UserTask.objects.filter(
        assigned_to=user,
        due_date__month=month,
        due_date__year=year
    ).select_related("task")

    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = (
        f'attachment; filename="audit_report_{month}_{year}.csv"'
    )

    writer = csv.writer(response)
    writer.writerow([
        "User",
        "Task",
        "Frequency",
        "Due Date",
        "Completed",
        "Completed At",
        "Delay (Days)",
        "Remarks",
    ])

    for t in tasks:
        delay = ""
        if t.status == "COMPLETED" and t.completed_at:
            delay_days = (t.completed_at.date() - t.due_date).days
            delay = max(delay_days, 0)

        writer.writerow([
            user.email,
            t.task.name if t.task else "Custom Task",
            t.task.frequency if t.task else "CUSTOM",
            t.due_date,
            "YES" if t.status == "COMPLETED" else "NO",
            t.completed_at,
            delay,
            t.remarks,
        ])

    return response


# ================= ADD CUSTOM TASK =================

@api_view(["POST"])
@permission_classes([IsAuthenticated, IsAccountsUser])
def add_custom_task(request):
    user = request.user
    data = request.data

    name = data.get("name")
    deadline = data.get("due_date")

    if not name or not deadline:
        return Response(
            {"error": "name and deadline are required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    today = timezone.now()

    task = UserTask.objects.create(
        assigned_to=user,
        task=None,
        remarks=name,
        due_date=deadline,
        month=today.month,
        year=today.year,
    )

    return Response(
        UserTaskSerializer(task).data,
        status=status.HTTP_201_CREATED
    )
class UserTaskListView(generics.ListAPIView):
    serializer_class = UserTaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserTask.objects.filter(
            assigned_to=self.request.user
        ).order_by("due_date")