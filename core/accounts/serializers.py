from rest_framework import serializers
from .models import User, JournalConnexion


class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
            "phone",
            "role",
            "password",
            "is_active",
            "created_at",
            "updated_at",
        ]

        extra_kwargs = {
            "password": {
                "write_only": True
            }
        }


    def create(self, validated_data):

        user = User.objects.create_user(
            **validated_data
        )

        return user


class JournalConnexionSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source="user.username",
        read_only=True
    )


    class Meta:

        model = JournalConnexion

        fields = [
            "id",
            "username",
            "user",
            "login_time",
            "logout_time",
            "ip_address",
            "device",
        ]