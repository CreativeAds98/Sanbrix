from django.utils.timezone import now
from .models import TaskMaster, UserTask
from .task_templates import ROLE_TASK_ACCESS
from .deadline_engine import calculate_due_date

def create_monthly_tasks_for_user(user):
    today = now()
    month = today.month
    year = today.year

    role = user.role
    allowed_tasks = ROLE_TASK_ACCESS.get(role)

    masters = TaskMaster.objects.all()

    for task in masters:
        # 🔐 Role filtering
        if allowed_tasks != "ALL" and task.name not in allowed_tasks:
            continue

        UserTask.objects.get_or_create(
            user=user,
            task=task,
            month=today.month,
            year=today.year,
            defaults={
                "due_date": calculate_due_date(task, today.year, today.month)
            }
        )
