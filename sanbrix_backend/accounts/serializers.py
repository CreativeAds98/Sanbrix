from time import timezone
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.utils import timezone
from .models import User, TaskMaster, UserTask
from rest_framework_simplejwt.views import TokenObtainPairView

# ================= USER SERIALIZER =================

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)
    terms_agreed = serializers.BooleanField(write_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'email',
            'password',
            'confirm_password',
            'terms_agreed',
            'role'
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError(
                {"password": "Passwords do not match"}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        validated_data.pop('terms_agreed')

        password = validated_data.pop('password')

        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()

        return user

# ================= JWT LOGIN SERIALIZER =================

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        data = super().validate(attrs)
        data['role'] = self.user.role
        data['email'] = self.user.email
        return data


# ================= TASK MASTER SERIALIZER =================

class TaskMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaskMaster
        fields = [
            "id",
            "name",
            "section",
            "frequency",
            "default_due_day",
            "default_due_weekday",
            "is_active",
        ]


# ================= USER TASK SERIALIZER =================

class UserTaskSerializer(serializers.ModelSerializer):
    # Frontend-friendly fields
    name = serializers.SerializerMethodField()
    section = serializers.SerializerMethodField()
    due_date = serializers.DateField(read_only=True)
    checked = serializers.SerializerMethodField()
    is_actionable_today = serializers.SerializerMethodField()

    class Meta:
        model = UserTask
        fields = [
        "id",
        "name",
        "section",
        "due_date",
        "checked",
        "remarks",
        "completed_at",
        "is_actionable_today",
    ]

    def get_name(self, obj):
        if obj.task:
            return obj.task.name
        return obj.remarks or "Custom Task"

    def get_section(self, obj):
        if obj.task:
            return obj.task.section
        return "Add-on Tasks"

    def get_checked(self, obj):
        return obj.status == "COMPLETED"

    def get_is_actionable_today(self, obj):
        today = timezone.now().date()
        return obj.due_date <= today
