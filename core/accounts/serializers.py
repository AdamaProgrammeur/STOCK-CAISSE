from rest_framework import serializers

from .models import User, JournalConnexion


# =========================================================
# UTILISATEUR
# =========================================================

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
            "last_login",
        ]

        extra_kwargs = {
            "password": {
                "write_only": True,
                "required": False,
            }
        }

    def create(self, validated_data):

        return User.objects.create_user(
            **validated_data
        )

    def update(self, instance, validated_data):

        password = validated_data.pop(
            "password",
            None
        )

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()

        return instance


# =========================================================
# HISTORIQUE DES CONNEXIONS
# =========================================================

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