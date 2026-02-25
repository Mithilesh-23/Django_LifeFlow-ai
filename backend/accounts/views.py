from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from accounts.models import UserProfile


@api_view(["POST"])
@permission_classes([AllowAny])
def sync_user(request):
    auth_header = request.headers.get("Authorization")

    if not auth_header:
        return Response({"error": "No token"}, status=401)

    try:
        # user info comes from frontend
        supabase_id = request.data.get("supabase_user_id")
        email = request.data.get("email")
        full_name = request.data.get("full_name")
        phone = request.data.get("phone")
        role = request.data.get("role", "user")

        user, created = UserProfile.objects.get_or_create(
            id=supabase_id,
            defaults={
                "email": email,
                "full_name": full_name,
                "phone": phone,
                "role": role,
                "approval_status": "approved" if role == "user" else "pending",
            },
        )

        return Response({
            "id": str(user.id),
            "role": user.role,
            "approval_status": user.approval_status,
            "created": created,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=400)