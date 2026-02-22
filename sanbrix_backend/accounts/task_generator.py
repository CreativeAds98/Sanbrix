from django.utils.timezone import now
from .models import TaskMaster, UserTask
from .task_templates import ROLE_TASK_ACCESS


def generate_tasks_for_user(user):
    today = now().date()
    month = today.month
    year = today.year

    role = user.role
    access = ROLE_TASK_ACCESS.get(role)

    if access is None:
        return

    # 🔥 VERY IMPORTANT FIX
    if access == "ALL":
        task_masters = TaskMaster.objects.filter(is_active=True)
    else:
        task_masters = TaskMaster.objects.filter(
            name__in=access,
            is_active=True
        )

    for template in task_masters:
        UserTask.objects.get_or_create(
            task=template,
            assigned_to=user,
            month=month,
            year=year,
            defaults={
                "due_date": today
            }
        )