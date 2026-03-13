from random import choices
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.timezone import now
from django.contrib.auth.models import BaseUserManager

class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')

        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)
class User(AbstractUser):
    ROLE_CHOICES = (
        ('ADMIN', 'Admin'),
        ('HR', 'HR'),
        ('CEO', 'CEO'),
        ('ACCOUNTS_HEAD', 'Accounts Head'),
        ('ACCOUNTS_L1', 'Accounts Level 1'),
        ('ACCOUNTS_L2', 'Accounts Level 2'),
        ('COST_CONSULTING', 'Cost Consulting'),
        ('SECRETARY', 'Secretary'),
    )

    username = None

    email = models.EmailField(unique=True)

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []
    objects = UserManager()

    def __str__(self):
        return f"{self.email} ({self.role})"

class TaskMaster(models.Model):

    SECTION_CHOICES = [
        ("Daily", "Daily"),
        ("Weekly", "Weekly"),
        ("Monthly", "Monthly"),
        ("Tax", "Tax"),
        ("Amc and Insurance", "Amc and Insurance"),
        ("Bills and Payments", "Bills and Payments"),
    ]

    FREQUENCY_CHOICES = [
        ("DAILY", "Daily"),
        ("WEEKLY", "Weekly"),
        ("MONTHLY", "Monthly"),
        ("QUARTERLY", "Quarterly"),
        ("YEARLY", "Yearly"),
    ]

    name = models.CharField(max_length=255, unique=True)
    section = models.CharField(max_length=50, choices=SECTION_CHOICES)
    frequency = models.CharField(max_length=20, choices=FREQUENCY_CHOICES)
    category = models.CharField(max_length=50, choices=SECTION_CHOICES)

    # 🔧 Deadline configuration (industry practice)
    default_due_day = models.IntegerField(
        null=True,
        blank=True,
        help_text="For monthly/yearly tasks (e.g. 25)"
    )
    default_due_weekday = models.IntegerField(
        null=True,
        blank=True,
        help_text="0=Monday ... 6=Sunday (for weekly tasks)"
    )

    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} [{self.frequency}]"

class UserTask(models.Model):

    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('COMPLETED', 'Completed'),
    )

    task = models.ForeignKey(
        TaskMaster,
        on_delete=models.CASCADE,
        related_name='assigned_tasks'
    )

    assigned_to = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='tasks'
    )

    due_date = models.DateField()

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    completed_at = models.DateTimeField(null=True, blank=True)
    remarks = models.TextField(blank=True)

    month = models.IntegerField(null=True, blank=True)
    year = models.IntegerField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def mark_completed(self):
        self.status = 'COMPLETED'
        self.completed_at = now()
        self.save()

    def __str__(self):
        return f"{self.task.name} → {self.assigned_to.email}"



 



