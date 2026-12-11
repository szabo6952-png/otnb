import { Application, Assets, Container, Sprite } from 'pixi.js';
import { Pane } from 'tweakpane';
import { gsap } from "gsap/dist/gsap";
import { useGSAP } from "@gsap/react/dist";

import { CustomEase } from "gsap/dist/CustomEase";
// CustomBounce requires CustomEase
import { CustomBounce } from "gsap/dist/CustomBounce";
// CustomWiggle requires CustomEase
import { CustomWiggle } from "gsap/dist/CustomWiggle";
import { RoughEase, ExpoScaleEase, SlowMo } from "gsap/dist/EasePack";

import { Draggable } from "gsap/dist/Draggable";
import { DrawSVGPlugin } from "gsap/dist/DrawSVGPlugin";
import { EaselPlugin } from "gsap/dist/EaselPlugin";
import { Flip } from "gsap/dist/Flip";
import { GSDevTools } from "gsap/dist/GSDevTools";
import { InertiaPlugin } from "gsap/dist/InertiaPlugin";
import { MotionPathHelper } from "gsap/dist/MotionPathHelper";
import { MotionPathPlugin } from "gsap/dist/MotionPathPlugin";
import { MorphSVGPlugin } from "gsap/dist/MorphSVGPlugin";
import { Observer } from "gsap/dist/Observer";
import { Physics2DPlugin } from "gsap/dist/Physics2DPlugin";
import { PhysicsPropsPlugin } from "gsap/dist/PhysicsPropsPlugin";
import { PixiPlugin } from "gsap/dist/PixiPlugin";
import { ScrambleTextPlugin } from "gsap/dist/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
// ScrollSmoother requires ScrollTrigger
import { ScrollSmoother } from "gsap/dist/ScrollSmoother";
import { ScrollToPlugin } from "gsap/dist/ScrollToPlugin";
import { SplitText } from "gsap/dist/SplitText";
import { TextPlugin } from "gsap/dist/TextPlugin";

gsap.registerPlugin(useGSAP,Draggable,DrawSVGPlugin,EaselPlugin,Flip,GSDevTools,InertiaPlugin,MotionPathHelper,MotionPathPlugin,MorphSVGPlugin,Observer,Physics2DPlugin,PhysicsPropsPlugin,PixiPlugin,ScrambleTextPlugin,ScrollTrigger,ScrollSmoother,ScrollToPlugin,SplitText,TextPlugin,RoughEase,ExpoScaleEase,SlowMo,CustomEase,CustomBounce,CustomWiggle);




// 1. Taille de votre canevas d'origine (à adapter si besoin)
const DESIGN_WIDTH = 1920;
const DESIGN_HEIGHT = 1080;

// 2. Initialiser PixiJS (plein écran)
const cadre = document.querySelector('.cadre-carre');
const app = new Application();
await app.init({ 'resizeTo': cadre, "backgroundColor": 0x222222, "antialias": true });
cadre.appendChild(app.canvas);

// 3. Conteneur responsive (empêche la déformation)
const responsiveContainer = new Container();
responsiveContainer.pivot.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
app.stage.addChild(responsiveContainer);

function resize() {
    // Mode « cover » : Math.max remplit tout l'écran sans déformation → le surplus est recadré (haut/bas sur écran large, côtés en portrait)
    const scale = Math.max(cadre.clientWidth / DESIGN_WIDTH, cadre.clientHeight / DESIGN_HEIGHT);
    responsiveContainer.scale.set(scale);
    responsiveContainer.position.set(cadre.clientWidth / 2, cadre.clientHeight / 2);
}
window.addEventListener('resize', resize);
resize();

// 4. Charger les images directement depuis assets/ (plus besoin d'atlas JSON)
// Ordre des calques, du FOND vers l'AVANT (le dernier de la liste est devant)
const textureNames = ['Frame 5.png', 'Frame 7.png', 'Frame 6.png'];
const textures = await Promise.all(textureNames.map((name) => Assets.load(`./assets/${name}`)));

const layers = [];

textures.forEach((texture, index) => {
    const sprite = new Sprite(texture);
    responsiveContainer.addChild(sprite);

    layers.push({ sprite, index });
});

// 6. Panneau de réglages Tweakpane (en haut à droite de la page)
const params = {
    parallaxe: 15,   // profondeur du mouvement par calque
    lissage: 0.08,   // 0.01 = réponse immédiate, 1 = très lent
    vibration: 2,    // amplitude de la vibration (px)
    vitesse: 8,      // vitesse de la vibration
};

const pane = new Pane({ title: 'Mouvements des calques' });
pane.addBinding(params, 'parallaxe', { min: 0, max: 60, step: 1 });
pane.addBinding(params, 'lissage', { min: 0.01, max: 1, step: 0.01 });
pane.addBinding(params, 'vibration', { min: 0, max: 40, step: 0.5 });
pane.addBinding(params, 'vitesse', { min: 0, max: 30, step: 0.5 });

// 7. Mouvement : parallaxe souris lissée + vibration sinusoïdale, appliqués à chaque frame
const mouse = { x: 0, y: 0 };
const current = { x: 0, y: 0 };

window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) - 0.5;
    mouse.y = (e.clientY / window.innerHeight) - 0.5;
});

app.ticker.add(() => {
    const t = performance.now() / 1000;

    current.x += (mouse.x - current.x) * params.lissage;
    current.y += (mouse.y - current.y) * params.lissage;

    layers.forEach(({ sprite, index }) => {
        const depth = (index + 1) * params.parallaxe;

        sprite.x = -current.x * depth + Math.sin(t * params.vitesse + index * 1.7) * params.vibration;
        sprite.y = -current.y * depth + Math.cos(t * params.vitesse * 1.3 + index * 2.1) * params.vibration;
    });
});
