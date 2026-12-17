from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification
from .serializers import NotificationSerializer


class NotificationListView(generics.ListAPIView):

    serializer_class = NotificationSerializer

    permission_classes = [
        IsAuthenticated
    ]

    def get_queryset(self):

        return (
            Notification.objects
            .filter(
                utilisateur=self.request.user
            )
            .select_related("produit")
            .order_by("-created_at")
        )


class NotificationUnreadListView(
    generics.ListAPIView
):

    serializer_class = NotificationSerializer

    permission_classes = [
        IsAuthenticated
    ]

    def get_queryset(self):

        return (
            Notification.objects
            .filter(
                utilisateur=self.request.user,
                lu=False
            )
            .select_related("produit")
            .order_by("-created_at")
        )


class NotificationMarkReadView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request, pk):

        try:

            notification = Notification.objects.get(
                pk=pk,
                utilisateur=request.user
            )

        except Notification.DoesNotExist:

            return Response(
                {
                    "detail":
                        "Notification introuvable."
                },
                status=404
            )

        notification.lu = True

        notification.save(
            update_fields=["lu"]
        )

        return Response(
            {
                "detail":
                    "Notification marquée comme lue."
            }
        )


class NotificationMarkAllReadView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        Notification.objects.filter(
            utilisateur=request.user,
            lu=False
        ).update(
            lu=True
        )

        return Response(
            {
                "detail":
                    "Toutes les notifications ont été marquées comme lues."
            }
        )