/* ============================================================
 *  主板 3D 互动学习模块（手机优先）
 *  - 纯 CSS 3D + Pointer 事件，无第三方依赖
 *  - 拖动旋转视角；点击部件或底部标签查看中英文说明
 * ============================================================ */
(function () {
    "use strict";

    // 部件定义：rects 为板面百分比矩形 [left, top, width, height]，z 为离板高度
    var PARTS = [
        {
            id: "io", z: 13, rects: [[1.5, 8, 5, 40]],
            zh: "后置 I/O 接口区", en: "Rear I/O Panel",
            dz: "主板后侧的接口区，包含 USB、网线口、音频孔和视频输出，用金属挡板固定在机箱后面。",
            de: "The rear port cluster: USB, Ethernet, audio jacks and video outputs, fixed to the case with a metal shield."
        },
        {
            id: "vrm", z: 11, rects: [[11, 5, 32, 9], [7.5, 15, 5, 13]],
            zh: "VRM 供电与散热片", en: "VRM & Heatsinks",
            dz: "盖在 CPU 供电模块上的散热片，负责把电源的 12V 转换成 CPU 需要的低压大电流，工作时很烫。",
            de: "Heatsinks over the voltage regulators that turn 12V into the low-voltage, high-current power a CPU needs. They get hot."
        },
        {
            id: "cpu", z: 7, rects: [[15, 20, 20, 20]],
            zh: "CPU 插槽", en: "CPU Socket",
            dz: "安装处理器的地方，内部是极细密的针脚或触点。Intel 和 AMD 的插槽互不通用，装 CPU 时要对准防呆缺口。",
            de: "Where the CPU is installed. Its pins are extremely dense and fragile. Intel and AMD sockets are not compatible; align the keying notch."
        },
        {
            id: "ram", z: 9, rects: [[58, 10, 4, 44], [63.2, 10, 4, 44], [68.4, 10, 4, 44], [73.6, 10, 4, 44]],
            zh: "内存插槽", en: "RAM Slots",
            dz: "插内存条（DDR4/DDR5）的长插槽，四条通常组成双通道。只装两条时优先插第 2、4 条，性能更好。",
            de: "Long slots for DDR4/DDR5 memory. Four slots usually run dual-channel; with two sticks, use slots 2 and 4 for best performance."
        },
        {
            id: "atx", z: 12, rects: [[88, 22, 7, 21]],
            zh: "24-pin 主板供电", en: "24-pin ATX Power",
            dz: "电源给主板供电的主接口，共 24 针。没插紧会导致电脑点不亮或随机重启。",
            de: "The main power connection from the PSU to the motherboard, 24 pins. If it is loose the PC may not boot or may reboot randomly."
        },
        {
            id: "eps", z: 11, rects: [[47, 4.5, 9, 6]],
            zh: "CPU 8-pin 供电", en: "8-pin EPS Power",
            dz: "专门给 CPU 供电的接口，插在主板左上/上方。高端 CPU 需要它才能稳定满载运行。",
            de: "A dedicated CPU power connector near the top of the board. High-end CPUs need it to run stably at full load."
        },
        {
            id: "m2", z: 2, rects: [[12, 50, 34, 5]],
            zh: "M.2 固态硬盘位", en: "M.2 SSD Slot",
            dz: "安装 M.2 固态硬盘（NVMe）的扁平插槽，硬盘直接贴在主板上，速度快、不用接线。",
            de: "A flat slot for M.2 NVMe SSDs. The drive sits directly on the board: fast, with no cables needed."
        },
        {
            id: "pcie", z: 7, rects: [[9, 64, 54, 7], [9, 76, 54, 6]],
            zh: "PCIe 插槽", en: "PCIe Slots",
            dz: "安装显卡、采集卡等扩展卡的长插槽。最上面那条通常是 x16、速度最快，显卡优先插它。",
            de: "Long slots for expansion cards such as graphics cards. The top one is usually the fastest x16 slot, so the GPU goes there first."
        },
        {
            id: "chipset", z: 6, rects: [[66, 73, 19, 16]],
            zh: "芯片组（PCH）", en: "Chipset (PCH)",
            dz: "主板的交通枢纽，负责管理 SATA、USB 等外围接口，并通过总线与 CPU 通信。",
            de: "The board's traffic hub. It manages SATA, USB and other peripherals, and talks to the CPU over a dedicated link."
        },
        {
            id: "sata", z: 6, rects: [[87, 60, 10, 17]],
            zh: "SATA 接口", en: "SATA Ports",
            dz: "连接 2.5 英寸固态硬盘或机械硬盘的接口，需要单独的数据线，速度比 M.2 慢很多。",
            de: "Ports for 2.5-inch SSDs and hard drives. They need a separate data cable and are much slower than M.2."
        },
        {
            id: "cmos", z: 4, rects: [[46, 86, 9, 9]],
            zh: "CMOS 电池", en: "CMOS Battery",
            dz: "一颗纽扣电池，为保存 BIOS 设置的小芯片供电。取下它可以让 BIOS 恢复出厂设置。",
            de: "A coin cell that powers the chip storing BIOS settings. Removing it resets the BIOS to defaults."
        },
        {
            id: "fan", z: 8, rects: [[39, 4.5, 6, 4], [86.5, 86, 6, 4]],
            zh: "风扇接口", en: "Fan Headers",
            dz: "给机箱风扇、CPU 散热器风扇供电并调速的 4 针接口，主板会根据温度自动调节转速。",
            de: "4-pin headers that power and control case and CPU cooler fans; the board adjusts their speed based on temperature."
        },
        {
            id: "fpanel", z: 6, rects: [[60, 88, 16, 4]],
            zh: "前置面板接口", en: "Front Panel Header",
            dz: "连接机箱电源键、重启键和电源指示灯的排针，装机时最容易接错的地方，请看主板说明书。",
            de: "Pins for the case power button, reset button and power LED. It is the easiest thing to miswire, so check the manual."
        },
        {
            id: "audio", z: 3, rects: [[10, 86, 9, 8]],
            zh: "音频芯片", en: "Audio Codec",
            dz: "板载声卡芯片，负责把数字信号变成耳机和音箱能播放的声音，旁边通常还有音频电容。",
            de: "The onboard audio chip that converts digital signals into sound for headphones and speakers, usually flanked by audio capacitors."
        }
    ];

    // 纯装饰：螺丝孔、电容、丝印文字（不可点击）
    var DECO = [
        { cls: "d-hole", x: 2.4, y: 2.4, w: 2.6, h: 2.6 },
        { cls: "d-hole", x: 95, y: 2.4, w: 2.6, h: 2.6 },
        { cls: "d-hole", x: 2.4, y: 95, w: 2.6, h: 2.6 },
        { cls: "d-hole", x: 95, y: 95, w: 2.6, h: 2.6 },
        { cls: "d-cap", x: 33, y: 16, w: 2.4, h: 2.4 },
        { cls: "d-cap", x: 37, y: 33, w: 2.4, h: 2.4 },
        { cls: "d-cap", x: 22, y: 47, w: 2.4, h: 2.4 },
        { cls: "d-cap", x: 51, y: 46, w: 2.4, h: 2.4 },
        { cls: "d-cap", x: 51, y: 60, w: 2.4, h: 2.4 },
        { cls: "d-cap", x: 80, y: 52, w: 2.4, h: 2.4 },
        { cls: "d-cap", x: 87, y: 47, w: 2.4, h: 2.4 },
        { cls: "d-cap", x: 62, y: 60, w: 2.4, h: 2.4 },
        { cls: "d-mark", x: 58, y: 6.2, text: "DDR5" },
        { cls: "d-mark", x: 9, y: 61.5, text: "PCIe 5.0" },
        { cls: "d-mark", x: 47.5, y: 51.2, text: "M.2" },
        { cls: "d-mark", x: 66.5, y: 90, text: "PCH" },
        { cls: "d-mark", x: 87, y: 57, text: "SATA" },
        { cls: "d-mark", x: 79.5, y: 32, text: "ATX" },
        { cls: "d-mark", x: 21, y: 16, text: "CPU" },
        { cls: "d-mark", x: 56, y: 88, text: "BAT" }
    ];

    var stage = document.getElementById("moboStage");
    if (!stage) return;

    var chips = document.getElementById("moboChips");
    var info = document.getElementById("moboInfo");
    var byId = {};

    // ===== 构建 3D 场景 =====
    var world = document.createElement("div");
    world.className = "mobo-world";

    // 板厚（背面一层）
    var slab = document.createElement("div");
    slab.className = "mobo-slab";
    world.appendChild(slab);

    var board = document.createElement("div");
    board.className = "mobo-board";

    PARTS.forEach(function (p) {
        byId[p.id] = p;
        p.rects.forEach(function (r) {
            var el = document.createElement("div");
            el.className = "mobo-part p-" + p.id;
            el.setAttribute("data-part", p.id);
            el.style.left = r[0] + "%";
            el.style.top = r[1] + "%";
            el.style.width = r[2] + "%";
            el.style.height = r[3] + "%";
            el.style.transform = "translateZ(" + p.z + "px)";
            board.appendChild(el);
        });
    });

    DECO.forEach(function (d) {
        var el = document.createElement("div");
        el.className = d.cls;
        el.style.left = d.x + "%";
        el.style.top = d.y + "%";
        el.style.width = d.w + "%";
        el.style.height = d.h + "%";
        if (d.text) el.textContent = d.text;
        board.appendChild(el);
    });

    world.appendChild(board);
    stage.appendChild(world);

    // 缩放按钮（手机友好，避免捏合手势与页面缩放冲突）
    var zoomBox = document.createElement("div");
    zoomBox.className = "mobo-zoom";
    zoomBox.innerHTML =
        '<button type="button" data-z="in" aria-label="Zoom in">＋</button>' +
        '<button type="button" data-z="out" aria-label="Zoom out">－</button>';
    stage.appendChild(zoomBox);

    // ===== 文本 =====
    function isEn() { return window.currentLang === "en"; }
    function pick(p) { return isEn() ? { n: p.en, d: p.de } : { n: p.zh, d: p.dz }; }

    // ===== 底部标签 =====
    PARTS.forEach(function (p) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "mobo-chip";
        b.setAttribute("data-part", p.id);
        b.addEventListener("click", function () { select(p.id); });
        chips.appendChild(b);
    });

    var selected = "cpu";

    function paintChips() {
        Array.prototype.forEach.call(chips.children, function (b) {
            var p = byId[b.getAttribute("data-part")];
            b.textContent = pick(p).n;
            b.classList.toggle("active", b.getAttribute("data-part") === selected);
        });
    }

    function paintActive() {
        Array.prototype.forEach.call(board.children, function (el) {
            if (!el.getAttribute) return;
            var id = el.getAttribute("data-part");
            if (id) el.classList.toggle("active", id === selected);
        });
    }

    function paintInfo() {
        var p = byId[selected];
        var txt = pick(p);
        info.innerHTML =
            '<div class="mi-dot p-' + p.id + '"></div>' +
            '<div class="mi-body">' +
                '<div class="mi-name">' + txt.n + '</div>' +
                '<div class="mi-desc">' + txt.d + '</div>' +
            '</div>';
    }

    function select(id) {
        if (!byId[id]) return;
        selected = id;
        paintActive();
        paintChips();
        paintInfo();
    }

    // ===== 尺寸自适应 / 旋转 / 拖动 =====
    var isTouch = ("ontouchstart" in window) ||
        (window.matchMedia && window.matchMedia("(hover: none)").matches);
    var zoom = 1;
    var pitch = isTouch ? 42 : 56;
    var yaw = isTouch ? -8 : -14;
    var basePitch = pitch, baseYaw = yaw;
    var yawStep = 0.5, pitchStep = 0.3;
    var dragging = false, startX = 0, startY = 0, moved = 0, lastInteract = Date.now();

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function apply() {
        world.style.transform =
            "translate(-50%, -50%) rotateX(" + pitch.toFixed(2) + "deg)" +
            " rotateZ(" + yaw.toFixed(2) + "deg) scale(" + zoom.toFixed(3) + ")";
    }

    // 按舞台实际尺寸计算主板大小，不依赖 aspect-ratio（老移动端不支持）
    function layout() {
        var r = stage.getBoundingClientRect();
        if (!r.width || !r.height) return; // 视图隐藏时跳过，显示后重新布局
        var w = Math.round(Math.min(r.width * (isTouch ? 0.76 : 0.88), r.height * (isTouch ? 1.15 : 1.35)));
        if (w < 150) w = Math.round(Math.min(300, r.width * 0.8));
        world.style.width = w + "px";
        world.style.height = Math.round(w * 0.8) + "px";
        // 拖动灵敏度随舞台尺寸归一：拖满宽度约转 180°
        yawStep = 180 / Math.max(r.width, 240);
        pitchStep = 90 / Math.max(r.height, 200);
        apply();
    }

    function onDown(x, y) {
        dragging = true;
        moved = 0;
        startX = x;
        startY = y;
        basePitch = pitch;
        baseYaw = yaw;
        lastInteract = Date.now();
        stage.classList.add("is-dragging");
    }

    function onMove(x, y) {
        if (!dragging) return;
        var dx = x - startX;
        var dy = y - startY;
        moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
        yaw = baseYaw + dx * yawStep;
        pitch = clamp(basePitch - dy * pitchStep, 18, 74);
        lastInteract = Date.now();
        apply();
    }

    function onUp(x, y) {
        if (!dragging) return;
        dragging = false;
        stage.classList.remove("is-dragging");
        lastInteract = Date.now();
        if (moved < 12) {
            var el = document.elementFromPoint(x, y);
            var part = el && el.closest ? el.closest(".mobo-part") : null;
            if (part) select(part.getAttribute("data-part"));
        }
    }

    if (window.PointerEvent) {
        stage.addEventListener("pointerdown", function (e) {
            if (e.target.closest && e.target.closest(".mobo-zoom")) return;
            if (e.pointerType === "mouse" && e.button !== 0) return;
            onDown(e.clientX, e.clientY);
            try { stage.setPointerCapture(e.pointerId); } catch (err) {}
        });
        stage.addEventListener("pointermove", function (e) {
            if (!dragging) return;
            if (e.cancelable) e.preventDefault();
            onMove(e.clientX, e.clientY);
        }, { passive: false });
        stage.addEventListener("pointerup", function (e) { onUp(e.clientX, e.clientY); });
        stage.addEventListener("pointercancel", function () {
            dragging = false;
            stage.classList.remove("is-dragging");
        });
    } else {
        // 老浏览器（无 PointerEvent）走触摸事件
        stage.addEventListener("touchstart", function (e) {
            if (e.target.closest && e.target.closest(".mobo-zoom")) return;
            var t = e.touches[0];
            onDown(t.clientX, t.clientY);
        }, { passive: true });
        stage.addEventListener("touchmove", function (e) {
            if (!dragging) return;
            if (e.cancelable) e.preventDefault();
            var t = e.touches[0];
            onMove(t.clientX, t.clientY);
        }, { passive: false });
        stage.addEventListener("touchend", function (e) {
            var t = e.changedTouches[0];
            onUp(t.clientX, t.clientY);
        });
        stage.addEventListener("touchcancel", function () {
            dragging = false;
            stage.classList.remove("is-dragging");
        });
    }

    zoomBox.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest("[data-z]") : null;
        if (!btn) return;
        zoom = clamp(zoom + (btn.getAttribute("data-z") === "in" ? 0.15 : -0.15), 0.7, 1.8);
        apply();
    });

    // 空闲时缓慢自转（触屏设备关闭，避免"自己乱动"）
    var lastT = 0;
    function tick(t) {
        if (!lastT) lastT = t;
        var dt = t - lastT;
        lastT = t;
        if (!isTouch && !dragging && Date.now() - lastInteract > 2600) {
            yaw += dt * 0.012;
            apply();
        }
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    // 尺寸变化重新布局（旋转屏幕、地址栏收起等）
    window.addEventListener("resize", layout);
    window.addEventListener("orientationchange", function () { setTimeout(layout, 150); });
    if (window.ResizeObserver) {
        new ResizeObserver(layout).observe(stage);
    }

    // 语言切换时刷新文案
    document.addEventListener("langchange", function () {
        paintChips();
        paintInfo();
    });

    layout();
    paintActive();
    paintChips();
    paintInfo();
})();
