from django.core.management.base import BaseCommand
from accounts.models import User


class Command(BaseCommand):
    help = "Seed sample users"

    def handle(self, *args, **kwargs):
        # Create a superuser if it doesn't exist
        if not User.objects.filter(email='admin@example.com').exists():
            User.objects.create_superuser(
                email='admin@example.com',
                password='admin123',
                role='ADMIN',
                first_name='Admin',
                last_name='User'
            )
            self.stdout.write(self.style.SUCCESS("✅ Superuser created: admin@example.com"))

        # Sample users for different roles
        sample_users = [
            {
                'email': 'hr@example.com',
                'password': 'hr123',
                'role': 'HR',
                'first_name': 'HR',
                'last_name': 'Manager'
            },
            {
                'email': 'ceo@example.com',
                'password': 'ceo123',
                'role': 'CEO',
                'first_name': 'CEO',
                'last_name': 'Executive'
            },
            {
                'email': 'accounts@example.com',
                'password': 'acc123',
                'role': 'ACCOUNTS_HEAD',
                'first_name': 'Accounts',
                'last_name': 'Head'
            },
            {
                'email': 'consultant@example.com',
                'password': 'cons123',
                'role': 'COST_CONSULTING',
                'first_name': 'Cost',
                'last_name': 'Consultant'
            },
        ]

        for user_data in sample_users:
            if not User.objects.filter(email=user_data['email']).exists():
                User.objects.create_user(**user_data)
                self.stdout.write(self.style.SUCCESS(f"✅ User created: {user_data['email']}"))

        self.stdout.write(self.style.SUCCESS("✅ Sample users seeded successfully"))