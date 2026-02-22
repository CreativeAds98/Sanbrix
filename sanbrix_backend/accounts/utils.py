from datetime import date
from calendar import monthrange
from .models import Task
from .task_templates import TASK_TEMPLATES

def create_tasks_for_user(user):
    today = date.today()
    year, month = today.year, today.month
    last_day = monthrange(year, month)[1]

    for tpl in TASK_TEMPLATES:
        day = min(tpl["deadline_day"], last_day)

        Task.objects.get_or_create(
            user=user,
            name=tpl["name"],
            defaults={
                "section": tpl["section"],
                "deadline": date(year, month, day),
            },
        )
