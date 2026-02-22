from django.core.management.base import BaseCommand
from accounts.models import TaskMaster
from accounts.task_templates import TASK_TEMPLATES


class Command(BaseCommand):
    help = "Seed TaskMaster from TASK_TEMPLATES"

    def handle(self, *args, **kwargs):
        TaskMaster.objects.all().delete()

        for category, data in TASK_TEMPLATES.items():
            frequency = data["frequency"]

            for item in data["tasks"]:
                TaskMaster.objects.get_or_create(
                    name=item["name"],
                    defaults={
                        "section": category,
                        "frequency": frequency,
                        "category": category,
                        "default_due_day": item.get("due_day"),
                    },
                )

        self.stdout.write(self.style.SUCCESS("✅ TaskMaster seeded successfully"))