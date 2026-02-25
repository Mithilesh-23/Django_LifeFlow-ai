import uuid
from django.db import models


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ("user", "User"),
        ("hospital_admin", "Hospital Admin"),
        ("ambulance_admin", "Ambulance Admin"),
        ("superadmin", "Super Admin"),
    ]

    APPROVAL_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    # ⭐ MUST match Supabase user id
    id = models.UUIDField(primary_key=True)

    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=20, blank=True)

    role = models.CharField(max_length=30, choices=ROLE_CHOICES)
    approval_status = models.CharField(
        max_length=20,
        choices=APPROVAL_CHOICES,
        default="pending",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # ✅ auto approve normal users
        if self.role == "user":
            self.approval_status = "approved"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.email} ({self.role})"