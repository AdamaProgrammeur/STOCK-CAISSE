from .models import Client


def rechercher_client(mot):

    return Client.objects.filter(

        nom__icontains=mot

    ) | Client.objects.filter(

        telephone__icontains=mot

    )