# L'eau haute du sas : un morceau de la peinture des Échasses (l'eau entre les deux murs), que le jeu étire vers le haut quand le sas est plein.
import json;from PIL import Image
S='/atelier/';V=json.load(open(S+'essai5/contenu/voyages/echasses3.json'))['sas'];K=json.load(open(S+'essai5/contenu/lieux/echasses3.json'))['carte']['cadre'];k=K['points_par_metre'];s=2**-.5
im=Image.open(S+'essai5/peintures/echasses3/aube_0.webp');H=round((K['nord']-K['sud'])*k*s);Y=lambda d:round(H-(d-K['sud'])*s*k);x0,yb,yn,z=V['eau']
c=im.crop((round((x0-K['ouest'])*k),Y(yn+z),round((V['porte']-K['ouest'])*k),Y(yb+z)));c.save(S+'essai5/images/objets/eau_sas.webp',quality=88,method=5);print('eau_sas',c.size)
