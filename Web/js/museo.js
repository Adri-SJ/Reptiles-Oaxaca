
// =====================================================
// REPTILES DE OAXACA
// ENTRE MONTAÑAS Y VALLES
// Micromuseo inmersivo WebXR
// =====================================================

const SPECIES = [
    {
        name: "Dragoncito oaxaqueño",
        scientific: "Abronia oaxacae",
        habitat: "BOSQUE MONTAÑOSO",
        zone: "San Pedro el Alto, Zimatlán",
        desc: "Habita los árboles de los bosques montañosos. Se alimenta de insectos y otros invertebrados. La pérdida de los bosques amenaza su supervivencia.",
        conservation: "Proteger los bosques es proteger al dragoncito.",
        asset: "#dragon",
        audio: "assets/sounds/dragoncito.mp3",
        color: "#526d42",
        accent: "#c4e29b",
        x: -2.45
    },
    {
        name: "Cascabel enana",
        scientific: "Crotalus intermedius",
        habitat: "BOSQUE TEMPLADO",
        zone: "Regiones montañosas de Oaxaca",
        desc: "Es una serpiente venenosa que habita ambientes montañosos. Se alimenta de pequeños vertebrados y contribuye al equilibrio ecológico.",
        conservation: "Si encuentras una, mantén una distancia segura.",
        asset: "#snake",
        audio: "assets/sounds/cascabel.mp3",
        color: "#79735e",
        accent: "#e0c58c",
        x: 0
    },
    {
        name: "Lagartija cornuda",
        scientific: "Phrynosoma braconnieri",
        habitat: "REGIÓN SEMIÁRIDA",
        zone: "Valle de Tehuacán-Cuicatlán",
        desc: "Su cuerpo aplanado y sus espinas favorecen el camuflaje y la defensa. Se alimenta de pequeños insectos, como las hormigas.",
        conservation: "Respeta su entorno y no la extraigas de la naturaleza.",
        asset: "#horn",
        audio: "assets/sounds/cornuda.mp3",
        color: "#b39460",
        accent: "#f6d39a",
        x: 2.45
    }
];


// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

AFRAME.registerComponent("museo", {

    init() {

        const scene = this.el;
        const enter = document.getElementById("enterButton");

        enter.disabled = true;
        enter.textContent = "Cargando museo...";

        if (scene.hasLoaded) {
            this.build();
        } else {
            scene.addEventListener(
                "loaded",
                () => this.build(),
                { once: true }
            );
        }
    },


    build() {

        const scene = this.el;
        const room = scene.querySelector("#room");

        const visited = new Set();
        const exhibits = [];

        let started = false;
        let muted = false;
        let selectedSpecies = null;
        let finalPlayed = false;


        // =================================================
        // CONFIGURACIÓN DE AUDIO
        // =================================================

        const ambientAudio = new Audio(
            "assets/sounds/ambiente.mp3"
        );

        ambientAudio.loop = true;
        ambientAudio.volume = 0.18;
        ambientAudio.preload = "auto";

        const finalAudio = new Audio(
            "assets/sounds/final.mp3"
        );

        finalAudio.volume = 0.85;
        finalAudio.preload = "auto";

        const narrationAudios = SPECIES.map(species => {

            const audio = new Audio(species.audio);

            audio.volume = 0.90;
            audio.preload = "auto";

            return audio;
        });

        let currentNarration = null;
        let audioToken = 0;

        let spatialContext = null;
        let spatialPanner = null;
        let spatialSource = null;


        // =================================================
        // AUDIO AMBIENTAL
        // =================================================

        function startAmbient() {

            if (muted) return;

            ambientAudio.volume = 0.18;

            ambientAudio.play().catch(error => {

                console.warn(
                    "No se pudo reproducir el ambiente:",
                    error
                );

            });
        }


        function lowerAmbient() {

            ambientAudio.volume = 0.05;
        }


        function restoreAmbient() {

            ambientAudio.volume = muted ? 0 : 0.18;
        }


        // =================================================
        // DETENER NARRACIONES
        // =================================================

        function stopNarration() {

            audioToken++;

            narrationAudios.forEach(audio => {

                audio.onended = null;
                audio.pause();
                audio.currentTime = 0;

            });

            currentNarration = null;

            restoreAmbient();
        }


        function stopFinal() {

            finalAudio.pause();
            finalAudio.currentTime = 0;
        }


        // =================================================
        // MENSAJE FINAL
        // =================================================

        function playFinal() {

            if (
                muted ||
                finalPlayed ||
                !started ||
                visited.size !== SPECIES.length
            ) {
                return;
            }

            stopNarration();

            lowerAmbient();

            finalAudio.currentTime = 0;

            finalAudio.play().catch(error => {

                console.warn(
                    "Error al reproducir el mensaje final:",
                    error
                );

                restoreAmbient();

            });
        }


        finalAudio.onended = () => {

            finalPlayed = true;

            restoreAmbient();

            console.log("Mensaje final completado");
        };


        // =================================================
        // REPRODUCIR NARRACIÓN
        // =================================================

        function playNarration(index) {

            if (muted || !started) return;

            stopNarration();
            stopFinal();

            const token = audioToken;

            const audio = narrationAudios[index];

            currentNarration = audio;

            audio.currentTime = 0;
            audio.volume = 0.90;

            lowerAmbient();


            // Esperar a que termine naturalmente
            // la narración antes del mensaje final.

            audio.onended = () => {

                if (token !== audioToken) return;

                currentNarration = null;

                restoreAmbient();

                console.log(
                    "Narración terminada:",
                    SPECIES[index].name
                );

                if (
                    visited.size === SPECIES.length &&
                    !finalPlayed
                ) {

                    playFinal();

                }
            };


            // Reproducción directa desde la selección

            audio.play().then(() => {

                console.log(
                    "Narración reproduciéndose:",
                    SPECIES[index].name
                );

            }).catch(error => {

                if (token !== audioToken) return;

                console.error(
                    "Error de narración:",
                    SPECIES[index].audio,
                    error
                );

                currentNarration = null;

                restoreAmbient();

            });
        }


        // =================================================
        // AUDIO ESPACIAL INDEPENDIENTE
        // =================================================

        function initializeSpatialAudio() {

            try {

                const AudioContextClass =
                    window.AudioContext ||
                    window.webkitAudioContext;

                if (!AudioContextClass) return;

                if (!spatialContext) {

                    spatialContext =
                        new AudioContextClass();

                    spatialPanner =
                        spatialContext.createPanner();

                    spatialPanner.panningModel = "HRTF";
                    spatialPanner.distanceModel = "inverse";

                    spatialPanner.refDistance = 3;
                    spatialPanner.maxDistance = 30;
                    spatialPanner.rolloffFactor = 0.5;

                    spatialPanner.connect(
                        spatialContext.destination
                    );
                }

                spatialContext.resume().catch(error => {

                    console.warn(
                        "Audio espacial no disponible:",
                        error
                    );

                });

            } catch (error) {

                console.warn(
                    "Error de audio espacial:",
                    error
                );
            }
        }


        function playSpatialEffect(x) {

            if (muted) return;

            initializeSpatialAudio();

            if (!spatialContext || !spatialPanner) return;

            try {

                if (spatialSource) {

                    try {
                        spatialSource.stop();
                    } catch (_) {}

                    spatialSource = null;
                }

                const ctx = spatialContext;
                const time = ctx.currentTime;

                if (spatialPanner.positionX) {

                    spatialPanner.positionX.value = x;
                    spatialPanner.positionY.value = 1.2;
                    spatialPanner.positionZ.value = -4.35;

                } else {

                    spatialPanner.setPosition(
                        x, 1.2, -4.35
                    );
                }

                const oscillator = ctx.createOscillator();
                const gain = ctx.createGain();

                oscillator.type = "sine";

                oscillator.frequency.setValueAtTime(
                    740,
                    time
                );

                oscillator.frequency.exponentialRampToValueAtTime(
                    420,
                    time + 0.20
                );

                gain.gain.setValueAtTime(
                    0.001,
                    time
                );

                gain.gain.linearRampToValueAtTime(
                    0.12,
                    time + 0.03
                );

                gain.gain.exponentialRampToValueAtTime(
                    0.001,
                    time + 0.25
                );

                oscillator.connect(gain);
                gain.connect(spatialPanner);

                spatialSource = oscillator;

                oscillator.start(time);
                oscillator.stop(time + 0.26);

                oscillator.onended = () => {

                    oscillator.disconnect();
                    gain.disconnect();

                    if (spatialSource === oscillator) {
                        spatialSource = null;
                    }
                };

            } catch (error) {

                console.warn(
                    "Error de efecto espacial:",
                    error
                );
            }
        }


        // Actualizar orientación del oyente

        const listenerPosition = new THREE.Vector3();
        const listenerForward = new THREE.Vector3();
        const listenerUp = new THREE.Vector3();
        const listenerQuaternion = new THREE.Quaternion();

        this.updateAudioListener = () => {

            if (
                !spatialContext ||
                !scene.camera ||
                spatialContext.state !== "running"
            ) {
                return;
            }

            const camera = scene.camera;

            camera.getWorldPosition(listenerPosition);
            camera.getWorldDirection(listenerForward);

            camera.getWorldQuaternion(
                listenerQuaternion
            );

            listenerUp.set(0, 1, 0);

            listenerUp.applyQuaternion(
                listenerQuaternion
            );

            const listener = spatialContext.listener;

            if (listener.positionX) {

                listener.positionX.value = listenerPosition.x;
                listener.positionY.value = listenerPosition.y;
                listener.positionZ.value = listenerPosition.z;

                listener.forwardX.value = listenerForward.x;
                listener.forwardY.value = listenerForward.y;
                listener.forwardZ.value = listenerForward.z;

                listener.upX.value = listenerUp.x;
                listener.upY.value = listenerUp.y;
                listener.upZ.value = listenerUp.z;

            } else {

                listener.setPosition(
                    listenerPosition.x,
                    listenerPosition.y,
                    listenerPosition.z
                );

                listener.setOrientation(
                    listenerForward.x,
                    listenerForward.y,
                    listenerForward.z,
                    listenerUp.x,
                    listenerUp.y,
                    listenerUp.z
                );
            }
        };


        // =================================================
        // FUNCIONES DE GEOMETRÍA
        // =================================================

        function add(tag, attributes, parent = room) {

            const element = document.createElement(tag);

            Object.entries(attributes).forEach(([key, value]) => {

                element.setAttribute(key, value);

            });

            parent.appendChild(element);

            return element;
        }


        function box(
            position,
            width,
            height,
            depth,
            color,
            parent = room
        ) {

            return add("a-box", {

                position,
                width,
                height,
                depth,
                color,

                material: "roughness: 0.9; metalness: 0"

            }, parent);
        }


        function cylinder(
            position,
            radius,
            height,
            color,
            parent = room
        ) {

            return add("a-cylinder", {

                position,
                radius,
                height,
                color,
                "segments-radial": 10

            }, parent);
        }


        function cone(
            position,
            radius,
            height,
            color,
            rotation,
            parent = room
        ) {

            return add("a-entity", {

                position,
                rotation,

                geometry: `
                    primitive: cone;
                    radiusBottom: ${radius};
                    radiusTop: 0;
                    height: ${height};
                    segmentsRadial: 6
                `,

                material: `color: ${color}; roughness: 1`

            }, parent);
        }


        function rock(
            position,
            radius,
            color,
            scale,
            parent = room
        ) {

            return add("a-dodecahedron", {

                position,
                radius,
                color,
                scale,
                rotation: "20 45 15"

            }, parent);
        }


        // =================================================
        // PANELES DE INFORMACIÓN
        // =================================================

        function panel(
            position,
            width,
            height,
            parent = room
        ) {

            const canvas = document.createElement("canvas");

            canvas.width = 1024;

            canvas.height = Math.round(
                1024 * height / width
            );

            const texture = new THREE.CanvasTexture(canvas);

            texture.colorSpace = THREE.SRGBColorSpace;

            const element = add("a-plane", {

                position,
                width,
                height

            }, parent);


            function paint(
                title,
                subtitle = "",
                body = "",
                accent = "#bfd5a6"
            ) {

                const context = canvas.getContext("2d");

                const w = canvas.width;
                const h = canvas.height;

                const gradient =
                    context.createLinearGradient(0, 0, w, h);

                gradient.addColorStop(0, "#21382b");
                gradient.addColorStop(1, "#101f18");

                context.fillStyle = gradient;
                context.fillRect(0, 0, w, h);

                context.strokeStyle = accent;
                context.lineWidth = 4;

                context.strokeRect(
                    8, 8, w - 16, h - 16
                );

                context.textAlign = "center";
                context.textBaseline = "middle";


                // Botones

                if (!subtitle && !body) {

                    context.fillStyle = "#f5efdf";

                    context.font =
                        `bold ${Math.min(65, h * 0.45)}px Arial`;

                    context.fillText(
                        title,
                        w / 2,
                        h / 2,
                        w - 65
                    );

                    texture.needsUpdate = true;

                    return;
                }


                // Título

                const titleSize =
                    Math.min(65, h * 0.28);

                const subtitleSize =
                    Math.min(40, h * 0.18);

                context.fillStyle = "#fff6df";

                context.font =
                    `bold ${titleSize}px Arial`;

                context.fillText(
                    title,
                    w / 2,
                    h * (body ? 0.15 : 0.33),
                    w - 70
                );


                // Subtítulo

                context.fillStyle = accent;

                context.font =
                    `${subtitleSize}px Arial`;

                context.fillText(
                    subtitle,
                    w / 2,
                    h * (body ? 0.30 : 0.72),
                    w - 70
                );


                // Descripción

                if (body) {

                    let fontSize = 34;
                    let lines = [];

                    function wrap() {

                        const result = [];
                        let line = "";

                        for (const word of body.split(" ")) {

                            const next =
                                line + word + " ";

                            if (
                                context.measureText(next).width
                                > w - 100 && line
                            ) {

                                result.push(line.trim());
                                line = word + " ";

                            } else {

                                line = next;

                            }
                        }

                        if (line.trim()) {
                            result.push(line.trim());
                        }

                        return result;
                    }


                    do {

                        context.font =
                            `${fontSize}px Arial`;

                        lines = wrap();

                        if (
                            lines.length * fontSize * 1.3
                            <= h * 0.49
                        ) {

                            break;
                        }

                        fontSize -= 2;

                    } while (fontSize > 18);


                    context.fillStyle = "#f5efdf";

                    let y = h * 0.46;

                    lines.forEach(line => {

                        context.fillText(
                            line,
                            w / 2,
                            y
                        );

                        y += fontSize * 1.3;

                    });
                }

                texture.needsUpdate = true;
            }


            function applyTexture() {

                const mesh = element.getObject3D("mesh");

                if (!mesh) return;

                mesh.material = new THREE.MeshBasicMaterial({

                    map: texture,
                    side: THREE.DoubleSide

                });
            }


            element.addEventListener(
                "loaded",
                applyTexture,
                { once: true }
            );

            if (element.hasLoaded) {
                applyTexture();
            }

            return {
                el: element,
                paint
            };
        }


        // =================================================
        // CONSTRUCCIÓN DE LA SALA
        // =================================================

        box(
            "0 -0.12 -2.5",
            10, 0.22, 8.5,
            "#40362c"
        );

        const woodColors = [
            "#8c7254",
            "#957b5c",
            "#82694f",
            "#a08563",
            "#887053"
        ];


        // Tablones del piso

        for (let i = 0; i < 20; i++) {

            box(
                `${-4.75 + i * 0.5} -0.005 -2.5`,
                0.485, 0.025, 8.5,
                woodColors[i % woodColors.length]
            );
        }


        // Paredes

        box(
            "0 2.3 -6.65",
            10, 4.6, 0.2,
            "#293c30"
        );

        box(
            "-5 2.3 -2.5",
            0.2, 4.6, 8.5,
            "#536454"
        );

        box(
            "5 2.3 -2.5",
            0.2, 4.6, 8.5,
            "#536454"
        );

        box(
            "0 2.3 1.7",
            10, 4.6, 0.2,
            "#293c30"
        );


        // Techo

        box(
            "0 4.6 -2.5",
            10, 0.15, 8.5,
            "#344337"
        );


        // Revestimiento inferior

        box(
            "0 0.45 -6.48",
            9.8, 0.9, 0.12,
            "#67503b"
        );

        box(
            "-4.85 0.45 -2.5",
            0.12, 0.9, 8.2,
            "#67503b"
        );

        box(
            "4.85 0.45 -2.5",
            0.12, 0.9, 8.2,
            "#67503b"
        );


        // Listones de madera

        for (let i = 0; i < 25; i++) {

            box(
                `${-4.8 + i * 0.4} 2.3 -6.46`,
                0.085, 4.6, 0.1,
                "#82664a"
            );
        }


        // Vigas

        for (const z of [-5.7, -3.5, -1.3, 0.9]) {

            box(
                `0 4.42 ${z}`,
                9.8, 0.23, 0.18,
                "#665039"
            );
        }


        // Tapete central

        box(
            "0 0.025 -1.1",
            3.6, 0.025, 2.7,
            "#3d5642"
        );


        // =================================================
        // ILUMINACIÓN
        // =================================================

        for (const x of [-2.45, 0, 2.45]) {

            box(
                `${x} 4.3 -4.1`,
                1.2, 0.16, 0.42,
                "#292c28"
            );

            add("a-box", {

                position: `${x} 4.2 -4.1`,

                width: 0.9,
                height: 0.07,
                depth: 0.24,

                material: "shader: flat; color: #fff0cf"
            });


            add("a-entity", {

                position: `${x} 3.7 -3.3`,

                light: `
                    type: point;
                    intensity: 1.6;
                    distance: 7;
                    decay: 2;
                    color: #fff0d5
                `
            });
        }


        // =================================================
        // TÍTULO Y PROGRESO
        // =================================================

        const title = panel(
            "0 3.65 -6.30",
            7.6,
            0.83
        );

        title.paint(
            "REPTILES DE OAXACA",
            "Entre montañas y valles"
        );


        const status = panel(
            "0 2.78 -6.25",
            3.9,
            0.66
        );


        const info = panel(
            "0 1.12 -2.65",
            2.9,
            1.05
        );

        info.el.setAttribute(
            "visible",
            false
        );


        // =================================================
        // CONSOLA DEL VISITANTE
        // =================================================

        box(
            "0 0.32 -2.0",
            3.25, 0.64, 0.38,
            "#382d23"
        );

        box(
            "0 0.65 -2.0",
            3.35, 0.08, 0.46,
            "#957b58"
        );


        function button(x, label, callback) {

            const result = panel(
                `${x} 0.78 -1.78`,
                0.92,
                0.27
            );

            result.paint(label);

            result.el.classList.add("clickable");

            result.el.addEventListener(
                "click",
                callback
            );

            return result;
        }


        // =================================================
        // ACTUALIZAR PROGRESO
        // =================================================

        function update() {

            if (!started) {

                status.paint(
                    "BIENVENIDO",
                    "Inicia la experiencia"
                );

                return;
            }


            if (visited.size === SPECIES.length) {

                status.paint(
                    "RECORRIDO COMPLETADO",
                    "3 / 3 especies · Conocer es proteger"
                );

            } else {

                status.paint(
                    `${visited.size} / 3 ESPECIES EXPLORADAS`,
                    "Selecciona cada reptil"
                );
            }
        }


        // =================================================
        // INICIAR EXPERIENCIA
        // =================================================

        function startExperience() {

            started = true;

            startAmbient();

            initializeSpatialAudio();

            document.getElementById(
                "welcome"
            ).style.display = "none";

            startButton.paint("En recorrido");

            update();
        }


        const startButton = button(
            -1.05,
            "Iniciar",
            startExperience
        );


        // =================================================
        // REINICIAR
        // =================================================

        button(0, "Reiniciar", () => {

            stopNarration();
            stopFinal();

            if (spatialSource) {

                try {
                    spatialSource.stop();
                } catch (_) {}

                spatialSource = null;
            }

            visited.clear();

            selectedSpecies = null;
            finalPlayed = false;


            exhibits.forEach(exhibit => {

                exhibit.indicator.setAttribute(
                    "material",
                    `shader: flat; color: ${exhibit.species.color}`
                );

                exhibit.plaque.paint(
                    exhibit.species.name,
                    exhibit.species.scientific,
                    "",
                    exhibit.species.accent
                );
            });


            info.el.setAttribute(
                "visible",
                false
            );

            restoreAmbient();

            update();
        });


        // =================================================
        // SILENCIAR
        // =================================================

        const muteButton = button(
            1.05,
            "Silenciar",
            () => {

                muted = !muted;

                if (muted) {

                    stopNarration();
                    stopFinal();

                    ambientAudio.pause();

                    if (spatialSource) {

                        try {
                            spatialSource.stop();
                        } catch (_) {}

                        spatialSource = null;
                    }

                } else if (started) {

                    startAmbient();

                    initializeSpatialAudio();

                    if (selectedSpecies !== null) {

                        playNarration(selectedSpecies);
                    }
                }


                muteButton.paint(
                    muted
                        ? "Activar audio"
                        : "Silenciar"
                );
            }
        );


        // =================================================
        // VEGETACIÓN
        // =================================================

        function pine(x, z, size, parent) {

            cylinder(
                `${x} ${0.94 + size * 0.28} ${z}`,
                0.035 * size,
                size * 0.56,
                "#725039",
                parent
            );


            for (let i = 0; i < 3; i++) {

                cone(
                    `${x} ${0.94 + size * (0.48 + i * 0.19)} ${z}`,
                    size * (0.23 - i * 0.045),
                    size * 0.42,

                    [
                        "#345b35",
                        "#426b42",
                        "#54794a"
                    ][i],

                    "0 0 0",
                    parent
                );
            }
        }


        function grass(x, y, z, size, color, parent) {

            for (let i = 0; i < 5; i++) {

                cone(
                    `${x + (i - 2) * size * 0.12}
                     ${y + size * 0.16}
                     ${z}`,

                    size * 0.035,
                    size * 0.35,
                    color,

                    `0 ${i * 42} ${(i - 2) * 14}`,

                    parent
                );
            }
        }


        function cactus(x, z, size, parent) {

            cylinder(
                `${x} ${0.94 + size * 0.5} ${z}`,
                size * 0.12,
                size,
                "#527b43",
                parent
            );


            const arm1 = cylinder(
                `${x - size * 0.17} ${0.94 + size * 0.47} ${z}`,
                size * 0.075,
                size * 0.45,
                "#63874c",
                parent
            );

            arm1.setAttribute(
                "rotation",
                "0 0 55"
            );


            const arm2 = cylinder(
                `${x + size * 0.17} ${0.94 + size * 0.61} ${z}`,
                size * 0.075,
                size * 0.45,
                "#63874c",
                parent
            );

            arm2.setAttribute(
                "rotation",
                "0 0 -55"
            );
        }


        // =================================================
        // EXHIBICIONES
        // =================================================

        SPECIES.forEach((species, index) => {

            const group = add("a-entity", {

                position: `${species.x} 0 -4.35`

            });


            // Base de piedra

            box(
                "0 0.10 0",
                2.2, 0.2, 1.8,
                "#343a32",
                group
            );


            // Cuerpo de madera

            box(
                "0 0.47 0",
                2.08, 0.68, 1.68,
                "#6e533b",
                group
            );


            // Listones del pedestal

            for (let j = 0; j < 10; j++) {

                box(
                    `${-0.9 + j * 0.2} 0.47 0.85`,
                    0.035, 0.63, 0.025,
                    "#9a7955",
                    group
                );
            }


            // Marco superior

            box(
                "0 0.83 0",
                2.23, 0.12, 1.82,
                "#45372c",
                group
            );


            // Suelo natural

            box(
                "0 0.91 0",
                2.08, 0.08, 1.67,
                species.color,
                group
            );


            // Indicador luminoso

            const indicator = box(
                "0 0.79 0.92",
                1.8, 0.045, 0.025,
                species.color,
                group
            );

            indicator.setAttribute(
                "material",
                `shader: flat; color: ${species.color}`
            );


            // Fondo del hábitat

            box(
                "0 1.38 -0.86",
                2.12, 0.88, 0.08,

                [
                    "#314b35",
                    "#656557",
                    "#a28a60"
                ][index],

                group
            );


            for (const x of [-1.06, 1.06]) {

                box(
                    `${x} 1.39 -0.86`,
                    0.055, 0.9, 0.1,
                    "#4b3a2b",
                    group
                );
            }


            // Nombre científico

            const plaque = panel(
                "0 2.02 -0.65",
                2.15,
                0.49,
                group
            );

            plaque.paint(
                species.name,
                species.scientific,
                "",
                species.accent
            );

            plaque.el.classList.add("clickable");


            // Nombre del hábitat

            const habitatLabel = panel(
                "0 0.47 0.875",
                1.83,
                0.28,
                group
            );

            habitatLabel.paint(
                species.habitat
            );

            habitatLabel.el.classList.add("clickable");


            // Rocas

            for (let j = 0; j < 8; j++) {

                const x = -0.9 + j * 0.25;

                rock(
                    `${x} ${0.98 + (j % 2) * 0.015} -0.64`,

                    0.075 + (j % 3) * 0.025,

                    index === 2
                        ? "#c9ad7c"
                        : "#74786a",

                    "1.2 0.65 0.9",
                    group
                );
            }


            // =============================================
            // HÁBITAT DEL DRAGONCITO
            // =============================================

            if (index === 0) {

                pine(-0.78, -0.52, 0.60, group);
                pine(0.82, -0.58, 0.55, group);
                pine(-0.48, -0.69, 0.42, group);


                const branch = cylinder(
                    "0 1.01 -0.53",
                    0.065,
                    1.4,
                    "#785338",
                    group
                );

                branch.setAttribute(
                    "rotation",
                    "0 0 82"
                );


                for (let j = 0; j < 6; j++) {

                    grass(
                        -0.83 + j * 0.32,
                        0.95,
                        j % 2 ? -0.3 : -0.65,
                        0.30,
                        "#628747",
                        group
                    );
                }
            }


            // =============================================
            // HÁBITAT DE LA CASCABEL
            // =============================================

            if (index === 1) {

                rock(
                    "-0.8 1.12 -0.5",
                    0.25,
                    "#7c7a6c",
                    "1.2 0.7 0.9",
                    group
                );

                rock(
                    "0.82 1.08 -0.46",
                    0.21,
                    "#96917c",
                    "1 0.65 0.8",
                    group
                );


                for (let j = 0; j < 5; j++) {

                    grass(
                        -0.85 + j * 0.4,
                        0.95,
                        -0.5,
                        0.28,
                        "#ac9d68",
                        group
                    );
                }
            }


            // =============================================
            // HÁBITAT DE LA LAGARTIJA CORNUDA
            // =============================================

            if (index === 2) {

                cactus(-0.8, -0.52, 0.52, group);
                cactus(0.8, -0.57, 0.66, group);


                for (let j = 0; j < 5; j++) {

                    grass(
                        -0.85 + j * 0.4,
                        0.95,
                        -0.35,
                        0.22,
                        "#b5a16b",
                        group
                    );
                }
            }


            // =============================================
            // MODELO IMPORTADO
            // =============================================

            const holder = add("a-entity", {

                position: "0 0.98 0.12",
                rotation: "0 -25 0"

            }, group);


            const model = add("a-entity", {

                "gltf-model": species.asset

            }, holder);


            model.addEventListener(
                "model-loaded",
                () => {

                    const mesh =
                        model.getObject3D("mesh");

                    if (!mesh) return;

                    model.object3D.updateWorldMatrix(
                        true,
                        true
                    );

                    const bounds =
                        new THREE.Box3().setFromObject(mesh);

                    const size = bounds.getSize(
                        new THREE.Vector3()
                    );

                    const scale = 1.75 / Math.max(
                        size.x,
                        size.y,
                        size.z
                    );

                    if (
                        !Number.isFinite(scale) ||
                        scale <= 0
                    ) {
                        return;
                    }

                    model.object3D.scale.setScalar(
                        scale
                    );

                    model.object3D.updateWorldMatrix(
                        true,
                        true
                    );

                    const newBounds =
                        new THREE.Box3().setFromObject(mesh);

                    const center = newBounds.getCenter(
                        new THREE.Vector3()
                    );

                    const offset =
                        holder.object3D.worldToLocal(
                            new THREE.Vector3(
                                center.x,
                                newBounds.min.y,
                                center.z
                            )
                        );

                    model.object3D.position.sub(
                        offset
                    );

                    console.log(
                        "Modelo cargado:",
                        species.name
                    );
                }
            );


            model.addEventListener(
                "model-error",
                () => {

                    console.error(
                        "No se pudo cargar:",
                        species.asset
                    );
                }
            );


            // =============================================
            // ÁREA INTERACTIVA
            // =============================================

            const hitbox = add("a-box", {

                position: "0 1.33 0.1",

                width: 2.04,
                height: 0.82,
                depth: 1.5,

                material: `
                    transparent: true;
                    opacity: 0;
                    depthWrite: false
                `

            }, group);

            hitbox.classList.add("clickable");


            const exhibit = {
                index,
                species,
                group,
                model,
                indicator,
                plaque
            };

            exhibits.push(exhibit);


            // =============================================
            // SELECCIONAR REPTIL
            // =============================================

            function select() {

                if (!started) return;


                // Cerrar información del mismo reptil

                if (selectedSpecies === index) {

                    selectedSpecies = null;

                    info.el.setAttribute(
                        "visible",
                        false
                    );

                    stopNarration();

                    return;
                }


                // Guardar selección

                selectedSpecies = index;

                visited.add(index);


                // Cambio visual

                indicator.setAttribute(
                    "material",
                    `shader: flat; color: ${species.accent}`
                );


                plaque.paint(
                    species.name,
                    "✓ ESPECIE EXPLORADA",
                    "",
                    species.accent
                );


                // Mostrar ficha

                info.paint(
                    species.name,
                    species.zone,
                    species.desc + " " + species.conservation,
                    species.accent
                );


                info.el.setAttribute(
                    "visible",
                    true
                );


                // Actualizar progreso

                update();


                // Reproducir narración

                playNarration(index);


                // Efecto espacial independiente

                playSpatialEffect(species.x);


                // IMPORTANTE:
                // El mensaje final NO se reproduce aquí.
                // Se activa mediante audio.onended,
                // cuando termina una narración y
                // las tres especies están exploradas.
            }


            hitbox.addEventListener(
                "click",
                select
            );

            plaque.el.addEventListener(
                "click",
                select
            );

            habitatLabel.el.addEventListener(
                "click",
                select
            );
        });


        // =================================================
        // PLANTAS DECORATIVAS DE LA SALA
        // =================================================

        for (const x of [-4.3, 4.3]) {

            cylinder(
                `${x} 0.28 -4.2`,
                0.32,
                0.56,
                "#6d5840"
            );

            cylinder(
                `${x} 0.60 -4.2`,
                0.29,
                0.05,
                "#40362b"
            );


            for (let i = 0; i < 9; i++) {

                const angle =
                    i * Math.PI * 2 / 9;

                cone(

                    `${x + Math.cos(angle) * 0.15}
                     ${0.95 + (i % 3) * 0.1}
                     ${-4.2 + Math.sin(angle) * 0.15}`,

                    0.065,
                    0.65,

                    i % 2
                        ? "#567e46"
                        : "#3d6339",

                    `${Math.sin(angle) * 30}
                     0
                     ${Math.cos(angle) * 30}`
                );
            }
        }


        // =================================================
        // PANTALLA DE BIENVENIDA
        // =================================================

        const enterButton =
            document.getElementById("enterButton");

        enterButton.disabled = false;

        enterButton.textContent =
            "Iniciar experiencia";

        enterButton.addEventListener(
            "click",
            startExperience
        );


        update();

        console.log(
            "Museo Reptiles de Oaxaca cargado correctamente."
        );
    },


    // =====================================================
    // ACTUALIZACIÓN DEL AUDIO ESPACIAL
    // =====================================================

    tick() {

        if (this.updateAudioListener) {

            this.updateAudioListener();

        }
    }

});
