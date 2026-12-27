// Version 1.4

// ================================================================================
// INIT
// ================================================================================
//
// import U from "./utilities.js";
//
// U.setRuntime(runtime);
//
// const stopTick = U.addLayoutTick(() => {
//     console.log(runtime.dt);
// });
//
// stopTick();


// ================================================================================
// PICKS
// ================================================================================
//
// const ob = U.pick("TestObject", { var1: 1, var2: "hello" });
//
// const ob = U.pickSelected("TestObject");
//
// const arr = U.pickFilter("TestObject", { var1: 1, var2: "hello" });
//
// const arr = U.pickAll("TestObject");


// ================================================================================
// MATH
// ================================================================================
//
// U.shuffle(array);
//
// const num = U.getRandom(1, 3);
//
// const num = U.clamp(value, 0, 100);
//
// const time = U.formatTime(65); // "01:05"


// ================================================================================
// ANIMATION
// ================================================================================
//
// await U.slideText(text, 2);
//
// await U.moveLayerUp("players", 1080, 2);
//
// await U.scaleLayout(1.2, 2);
//
// await U.wait(1);
//
// new U.NumsAnimator(text, 0, 100, 1);
//
// new U.NumsAnimator(text, 0, 100, 1, {
//     outline: "#4873b3",
//     func: "in-circular"
// });
//
// new U.CardRotate(sprite, 0.5, 2);
//
// new U.CardRotate(sprite, 0.5, 2, 0.05, "Animation 1", 0, 1);
//
// U.convexButtonTwoPhases(button);
//
// U.convexButtonTwoPhases(button, {
//     mode: "fade",
//     count: 3,
//     time: 0.4,
//     powerA: 0.055,
//     powerB: 0.04,
//     sidePower: 0.035,
//     cols: 32,
//     rows: 8
// });


let _runtime = null;


function setRuntime(rn){
    _runtime = rn;
}


// Register a tick handler for the current layout only.
// The returned function can also be called to stop it manually.
function addLayoutTick(handler, runtime = _runtime){
    if(!runtime)
        throw new Error("U.setRuntime(runtime) must be called before addLayoutTick().");

    const layout = runtime.layout;
    let isActive = true;

    const stop = () => {
        if(!isActive) return;

        isActive = false;
        runtime.removeEventListener("tick", handler);
        layout.removeEventListener("beforelayoutend", stop);
    };

    runtime.addEventListener("tick", handler);
    layout.addEventListener("beforelayoutend", stop);

    return stop;
}


// MARK: PICKS
// ---------------------------------- PICKS ----------------------------------------- //
// ---------------------------------------------------------------------------------- //

function pick(ob, conditions){
    return _runtime.objects[ob].getAllInstances().find(inst =>
        Object.entries(conditions).every(([key, val]) => inst.instVars[key] === val)
    );    
}


// ---------------------------------------------------------------------------------- //

function pickSelected(ob){
    return _runtime.objects[ob].getPickedInstances()[0];
}


// ---------------------------------------------------------------------------------- //

function pickFilter(ob, conditions){
    return _runtime.objects[ob].getAllInstances().filter(inst =>
        Object.entries(conditions).every(([key, val]) => inst.instVars[key] === val)
    );    
}


// ---------------------------------------------------------------------------------- //

function pickAll(ob){
    return _runtime.objects[ob].getAllInstances();
}


// MARK: MATH
// ---------------------------------- MATH ------------------------------------------ //
// ---------------------------------------------------------------------------------- //

// Perfect sorting without repeating
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}


// ---------------------------------------------------------------------------------- //

function getRandom(min, max){
    return Math.round(Math.random() * (max - min) + min);
}


// ---------------------------------------------------------------------------------- //
// Данная функция удерживает число в диапазоне. Напрмер 0 - 20

function clamp(v, min, max){
    return Math.min(Math.max(v, min), max);
}


// ---------------------------------------------------------------------------------- //

function formatTime(seconds){
    const totalSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}


// MARK: Slide text
async function slideText(t, time){
    t.behaviors.Tween.startTween(
        "x",
        _runtime.layout.width / 2,
        0.3,
        "out-circular"
    );

    await _runtime.callFunction("delays", 0.33);

    t.behaviors.Tween.startTween(
        "x",
        t.x + 64,
        time,
        "out-circular"
    );

    await _runtime.callFunction("delays", time);

    t.behaviors.Tween.startTween(
        "x",
        _runtime.layout.width + 500,
        0.3,
        "in-circular",
        { destroyOnComplete: true }
    );
}


// MARK: moveLayerUp
async function moveLayerUp(layerName, distance, duration) {

    const layer = _runtime.layout.getLayer(layerName);
    const startY = layer.scrollY;
    const targetY = startY - distance;

    let t = 0;
    let progress = 0;

    while (t < duration) {
        t += _runtime.dt;
        progress = t / duration;

        if (t > 1)
            t = 1;

        // easeOutCubic
        const e = 1 - Math.pow(1 - progress, 3);

        // lerp
        layer.scrollY = startY + (targetY - startY) * e;

        await _runtime.callFunction("delays", 0);

    }

    layer.scrollY = targetY;
}


// MARK: Layout scale
async function scaleLayout(scale, duration) {

    const layout = _runtime.layout;
    const start = layout.scale;

    let t = 0;

    while (t < duration) {
        t += _runtime.dt;

        let progress = t / duration;

        if (progress > 1)
            progress = 1;

        const e = 1 - Math.pow(1 - progress, 3);

        layout.scale = start + (scale - start) * e;

        await _runtime.callFunction("delays", 0);
    }

    layout.scale = scale;
}


// MARK: Wait
async function wait(time){
    return _runtime.callFunction("delays", time);
}


// ---------------------------------- CLASSES --------------------------------------- //

// MARK: Numbers animator
class NumsAnimator {
    constructor(ob, start, end, speed, params = {}) {

        this.params = params;
        this.ob = ob;

        this.start(start, end, speed);

        this.tickHandler = () => this.tick();
        this.stopTick = addLayoutTick(this.tickHandler);
    }

    async start(s, e, sp){

        let tweenFunc = "linear";

        if(this.params.func != null)
            tweenFunc = this.params.func;

        this.tw = this.ob.behaviors.Tween.startTween(
            "value",
            e,
            sp,
            tweenFunc,
            { startValue: s }
        );

        await this.tw.finished;

        this.stopTick();
        this.tw = null;
    }

    tick(){
        if(!this.tw || this.tw == null)
            return;

        const val = parseInt(this.tw.value).toString();

        if(this.params.outline != null)
            this.ob.text = "[outline=" + this.params.outline + "]" + val + "[/outline]";
        else
            this.ob.text = val;
    }
}


// MARK: Card rotation
class CardRotate {
    constructor(
        card,
        time,
        rotations,
        offset = 0.05,
        anim = "Animation 1",
        frameA = 0,
        frameB = 1
    ){
        this.flip(
            card,
            time,
            rotations,
            offset,
            anim,
            frameA,
            frameB
        );
    }


    async flip(card, time, count, skewK, anim, a, b) {

        const COLS = 4;
        const ROWS = 4;
        const one = time / count;

        let t = 0;
        let last = 0;
        let changed = -1;

        card.createMesh(COLS, ROWS);

        while (t < time) {
            t += _runtime.dt;

            const n = (t / one) | 0;
            const p = (t % one) / one;

            this.meshFlip(card, p, skewK, COLS, ROWS);

            if (last < 0.5 && p >= 0.5 && n !== changed) {
                changed = n;

                const isA =
                    card.animationName === anim &&
                    card.animationFrame === a;

                card.setAnimation(anim);
                card.animationFrame = isA ? b : a;
            }

            last = p;

            await _runtime.callFunction("delays", 0);
        }

        this.meshFlip(card, 0, skewK, COLS, ROWS);
    }


    meshFlip(card, p, skewK, COLS, ROWS) {

        p = p < 0 ? 0 : p > 1 ? 1 : p;

        const ang = Math.PI * p;
        const w = Math.abs(Math.cos(ang));

        const skew =
            Math.sin(ang) *
            skewK *
            (p < 0.5 ? 1 : -1);

        for (let c = 0; c < COLS; c++) {

            const baseX = c / (COLS - 1);
            const x = 0.5 + (baseX - 0.5) * w;
            const xF = 1 - 2 * baseX;

            for (let r = 0; r < ROWS; r++) {

                const baseY = r / (ROWS - 1);
                const yF = 1 - 2 * baseY;

                const y =
                    baseY +
                    skew *
                    xF *
                    yF;

                card.setMeshPoint(
                    c,
                    r,
                    {
                        x,
                        y
                    }
                );
            }
        }
    }
}


// MARK: Convex button 2 phases pulse
async function convexButtonTwoPhases(but, params = {}) {

    if (!but)
        return;

    if (but._meshPingPongActive)
        return;

    but._meshPingPongActive = true;

    const mode = params.mode ?? "infinite";
    const count = params.count ?? 3;

    const time = params.time ?? 0.8;

    const powerA = params.powerA ?? 0.055;
    const powerB = params.powerB ?? 0.04;
    const sidePower = params.sidePower ?? 0.035;

    const cols = params.cols ?? 32;
    const rows = params.rows ?? 8;

    let t = 0;

    but.instVars.meshPingPong = true;
    but.createMesh(cols, rows);

    while (but.instVars.meshPingPong) {

        t += _runtime.dt;

        const pulseIndex = Math.floor(t / time);

        if (
            (mode === "count" || mode === "fade") &&
            pulseIndex >= count
        ){
            break;
        }

        const localT = (t % time) / time;

        // 0 -> 1 -> 0
        const raw =
            (
                Math.sin(
                    localT * Math.PI * 2 -
                    Math.PI / 2
                ) + 1
            ) / 2;

        // smoothstep
        const k =
            raw *
            raw *
            (3 - 2 * raw);

        let fade = 1;

        if (mode === "fade") {

            fade = 1 - pulseIndex / count;

            if (fade < 0)
                fade = 0;
        }

        const pA = powerA * fade;
        const pB = powerB * fade;
        const sP = sidePower * fade;


        for (let c = 0; c < cols; c++) {

            for (let r = 0; r < rows; r++) {

                const x = c / (cols - 1);
                const y = r / (rows - 1);

                const curveX = Math.sin(x * Math.PI);
                const curveY = Math.sin(y * Math.PI);


                // ---------- PHASE A ----------

                let ax = x;
                let ay = y;

                if (r === 0)
                    ay = y - pA * curveX;

                if (r === rows - 1)
                    ay = y + pA * curveX;


                // ---------- PHASE B ----------

                let bx = x;
                let by = y;

                if (r === 0)
                    by = y + pB * curveX;

                if (r === rows - 1)
                    by = y - pB * curveX;

                if (c === 0)
                    bx = x - sP * curveY;

                if (c === cols - 1)
                    bx = x + sP * curveY;


                const nx = ax + (bx - ax) * k;
                const ny = ay + (by - ay) * k;

                but.setMeshPoint(
                    c,
                    r,
                    {
                        x: nx,
                        y: ny,
                        mode: "absolute"
                    }
                );
            }
        }

        await _runtime.callFunction("delays", 0);
    }


    // Reset mesh
    for (let c = 0; c < cols; c++) {

        for (let r = 0; r < rows; r++) {

            const x = c / (cols - 1);
            const y = r / (rows - 1);

            but.setMeshPoint(
                c,
                r,
                {
                    x,
                    y,
                    mode: "absolute"
                }
            );
        }
    }

    but.instVars.meshPingPong = false;
    but._meshPingPongActive = false;
}


// EXPORT
export default {
    setRuntime,
    addLayoutTick,

    pick,
    pickSelected,
    pickFilter,
    pickAll,

    shuffle,
    getRandom,
    clamp,
    formatTime,

    moveLayerUp,
    scaleLayout,
    slideText,
    convexButtonTwoPhases,
    wait,

    NumsAnimator,
    CardRotate
};