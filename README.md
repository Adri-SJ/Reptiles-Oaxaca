# Reptiles de Oaxaca: Entre montañas y valles

Micromuseo inmersivo educativo desarrollado para la materia de Realidad Virtual y Aumentada de la Universidad Anáhuac Oaxaca.

**Autor:** Carlos Adrian Salvador Jiménez  
**Plataforma:** WebXR

## Experiencia en línea

[Entrar al micromuseo](https://reptiles-oaxaca.vercel.app)

## Objetivo

Dar a conocer la biodiversidad de Oaxaca mediante una experiencia interactiva de realidad virtual, promoviendo el respeto y la conservación de los reptiles y sus hábitats.

## Exhibiciones

| Especie | Nombre científico | Hábitat representado |
| --- | --- | --- |
| Dragoncito oaxaqueño | *Abronia oaxacae* | Bosque montañoso |
| Cascabel enana | *Crotalus intermedius* | Bosque templado |
| Lagartija cornuda | *Phrynosoma braconnieri* | Región semiárida |

Cada exhibición incluye un modelo 3D, elementos de su hábitat, información y una narración. El museo registra las especies visitadas y presenta un mensaje final al completar el recorrido.

## Controles

- Seleccionar **Iniciar experiencia** en la pantalla de bienvenida.
- En computadora, utilizar el ratón para mirar alrededor y seleccionar los reptiles.
- En un visor compatible con WebXR, abrir la página HTTPS, entrar al modo VR y apuntar con el controlador a una exhibición para seleccionarla con el gatillo.
- Seleccionar nuevamente un reptil para alternar su información.
- Utilizar los controles del museo para reiniciar el recorrido o silenciar el sonido.

Duración prevista: 2–3 minutos.

## Tecnologías

- HTML, CSS y JavaScript.
- A-Frame 1.7.0 y WebXR.
- Three.js (integrado en A-Frame).
- Web Audio API para el efecto sonoro espacial.
- Blender y Python para los modelos 3D low-poly.
- Vercel para el despliegue HTTPS.

## Estructura

```text
Web/
├── index.html
├── js/
│   └── museo.js
└── assets/
    ├── models/
    │   ├── dragoncito_oaxaqueno.glb
    │   ├── cascabel_enana.glb
    │   └── lagartija_cornuda.glb
    └── sounds/
        ├── ambiente.mp3
        ├── dragoncito.mp3
        ├── cascabel.mp3
        ├── cornuda.mp3
        └── final.mp3
```

## Ejecución local

No requiere instalar dependencias de npm. Se necesita conexión a Internet para cargar A-Frame desde su CDN.

```bash
git clone https://github.com/Adri-SJ/Reptiles-Oaxaca.git
cd Reptiles-Oaxaca/Web
python3 -m http.server 8000
```

Abrir http://localhost:8000. En Windows también se puede ejecutar `py -m http.server 8000`. Para utilizar un visor de manera independiente, se recomienda el enlace HTTPS de Vercel.

## Desarrollo y solución de problemas

Durante el desarrollo se ajustaron los modelos, los paneles interactivos y la reproducción de audio. Las narraciones se gestionan mediante JavaScript Audio; el evento `onended` permite reproducir el mensaje final después de la última narración. El efecto de selección utiliza un PannerNode independiente, cuya posición se relaciona con la exhibición y la orientación del visitante.

## Créditos y uso de IA

- ChatGPT: asistencia en programación, diseño de la escena, generación de scripts de modelado y redacción de narraciones.
- ElevenLabs: generación de recursos de audio.
- Blender: creación y exportación de modelos GLB.
- A-Frame: framework de realidad virtual web ([documentación](https://aframe.io/docs/1.7.0/), licencia MIT).

Ejemplo representativo de instrucción de IA: generar un modelo low-poly de un reptil mediante Python en Blender, adecuado para una exhibición de realidad virtual. Los recursos fueron integrados y ajustados en la escena.

## Validación

La experiencia se ha desarrollado y probado en navegador y está publicada en Vercel. La comprobación física de los controles y del efecto espacial en Meta Quest 2, así como su evidencia audiovisual, están pendientes de documentar.

Proyecto académico con fines educativos.
