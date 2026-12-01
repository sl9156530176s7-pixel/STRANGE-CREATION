const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./index-vFN5LzAs.js","./index-BqTXFqaY.css"])))=>i.map(i=>d[i]);
import { a as require_jsx_runtime, i as soundManager, n as gameState, o as require_react, s as __toESM, t as __vitePreload } from "./index-vFN5LzAs.js";
import { A as PlaneGeometry, B as Shape, C as Mesh, D as Object3D, E as MeshStandardMaterial, F as Raycaster, G as TubeGeometry, H as SpotLight, I as RepeatWrapping, K as Vector2, L as RingGeometry, M as Points, N as PointsMaterial, O as OctahedronGeometry, P as Ray, R as SRGBColorSpace, S as MathUtils, T as MeshPhysicalMaterial, U as TextureLoader, V as SphereGeometry, W as TorusGeometry, _ as ExtrudeGeometry, a as BoxGeometry, b as HemisphereLight, c as CanvasTexture, d as CircleGeometry, f as Color, g as DodecahedronGeometry, h as DirectionalLight, i as Box3, j as PointLight, k as PerspectiveCamera, l as CapsuleGeometry, m as CylinderGeometry, n as PMREMGenerator, o as BufferAttribute, p as ConeGeometry, q as Vector3, r as WebGLRenderer, s as BufferGeometry, t as RoomEnvironment, u as CatmullRomCurve3, v as FogExp2, w as MeshBasicMaterial, x as LatheGeometry, y as Group, z as Scene } from "./vendor-three-qwvRJnEW.js";
// src/game/textures.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Procedural Canvas Texture Generators for Kalapur Mansion
* Zero external 404s, sharp anisotropic filtering, SRGBColorSpace.
*/
function createTextureFromCanvas(canvas, repeatX = 1, repeatY = 1) {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.repeat.set(repeatX, repeatY);
	texture.generateMipmaps = true;
	return texture;
}
function createDataTextureFromCanvas(canvas, repeatX = 1, repeatY = 1) {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = "";
	texture.wrapS = RepeatWrapping;
	texture.wrapT = RepeatWrapping;
	texture.repeat.set(repeatX, repeatY);
	texture.generateMipmaps = true;
	return texture;
}
function createWoodFloorTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#22150c";
	ctx.fillRect(0, 0, 512, 512);
	const plankHeight = 64;
	for (let y = 0; y < 512; y += plankHeight) {
		const shade = (Math.random() - .5) * 20;
		ctx.fillStyle = `rgb(${Math.floor(38 + shade)},${Math.floor(24 + shade * .8)},${Math.floor(15 + shade * .5)})`;
		ctx.fillRect(0, y, 512, 60);
		ctx.fillStyle = "#0a0503";
		ctx.fillRect(0, y + plankHeight - 4, 512, 4);
		const vSeam1 = 120 + y * 3 % 200;
		const vSeam2 = vSeam1 + 220;
		ctx.fillRect(vSeam1, y, 4, plankHeight);
		ctx.fillRect(vSeam2, y, 4, plankHeight);
		ctx.strokeStyle = "rgba(15, 8, 4, 0.4)";
		ctx.lineWidth = 1;
		for (let i = 0; i < 20; i++) {
			const gy = y + Math.random() * plankHeight;
			ctx.beginPath();
			ctx.moveTo(0, gy);
			ctx.bezierCurveTo(150, gy + (Math.random() - .5) * 8, 350, gy + (Math.random() - .5) * 8, 512, gy);
			ctx.stroke();
		}
		for (let d = 0; d < 8; d++) {
			const dx = Math.random() * 512;
			const dy = y + Math.random() * plankHeight;
			ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
			ctx.beginPath();
			ctx.arc(dx, dy, Math.random() * 6 + 2, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	return createTextureFromCanvas(canvas, 4, 4);
}
function createCeilingPlanksTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#2e1c12";
	ctx.fillRect(0, 0, 512, 512);
	const plankW = 48;
	for (let x = 0; x < 512; x += plankW) {
		const tone = Math.floor(40 + (Math.random() - .5) * 15);
		ctx.fillStyle = `rgb(${tone + 8},${tone - 5},${tone - 14})`;
		ctx.fillRect(x, 0, 45, 512);
		ctx.fillStyle = "#0f0805";
		ctx.fillRect(x + plankW - 3, 0, 3, 512);
		ctx.strokeStyle = "rgba(15, 8, 4, 0.45)";
		ctx.lineWidth = 1;
		for (let g = 0; g < 15; g++) {
			const gx = x + Math.random() * plankW;
			ctx.beginPath();
			ctx.moveTo(gx, 0);
			ctx.lineTo(gx + (Math.random() - .5) * 6, 512);
			ctx.stroke();
		}
		for (let n = 40; n < 512; n += 120) {
			ctx.fillStyle = "#111111";
			ctx.beginPath();
			ctx.arc(x + plankW / 2, n, 3.5, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	ctx.strokeStyle = "rgba(210, 210, 210, 0.15)";
	ctx.lineWidth = 1;
	for (let w = 0; w < 10; w++) {
		ctx.beginPath();
		ctx.moveTo(0, Math.random() * 90);
		ctx.lineTo(Math.random() * 90, 0);
		ctx.stroke();
	}
	return createTextureFromCanvas(canvas, 4, 4);
}
function createRoofTilesTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#5c221a";
	ctx.fillRect(0, 0, 512, 512);
	const rowH = 32;
	const tileW = 48;
	for (let y = 0; y < 512; y += rowH) {
		const rowOffset = y / rowH % 2 === 0 ? 0 : 24;
		for (let x = -24; x < 512; x += tileW) {
			const tileX = x + rowOffset;
			ctx.fillStyle = `rgb(${Math.floor(135 + (Math.random() - .5) * 25)},${Math.floor(55 + (Math.random() - .5) * 15)},${Math.floor(40 + (Math.random() - .5) * 10)})`;
			ctx.fillRect(tileX + 2, y + 2, 44, 28);
			const grad = ctx.createLinearGradient(tileX, y, tileX + tileW, y);
			grad.addColorStop(0, "rgba(0,0,0,0.4)");
			grad.addColorStop(.5, "rgba(255,255,255,0.15)");
			grad.addColorStop(1, "rgba(0,0,0,0.6)");
			ctx.fillStyle = grad;
			ctx.fillRect(tileX + 2, y + 2, 44, 28);
		}
		ctx.fillStyle = "rgba(0,0,0,0.65)";
		ctx.fillRect(0, y + rowH - 3, 512, 3);
	}
	return createTextureFromCanvas(canvas, 6, 6);
}
function createTantricWallWritingTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.clearRect(0, 0, 512, 512);
	ctx.fillStyle = "rgba(160, 18, 18, 0.85)";
	ctx.beginPath();
	ctx.ellipse(256, 260, 35, 45, 0, 0, Math.PI * 2);
	ctx.fill();
	[
		[-25, -50],
		[-10, -65],
		[10, -65],
		[28, -50],
		[42, -20]
	].forEach(([fx, fy]) => {
		ctx.beginPath();
		ctx.ellipse(256 + fx, 260 + fy, 8, 22, fx * .015, 0, Math.PI * 2);
		ctx.fill();
	});
	for (let d = 0; d < 5; d++) ctx.fillRect(240 + d * 10, 300, 3, Math.random() * 60 + 20);
	ctx.font = "bold 36px Rozha One, serif";
	ctx.fillStyle = "rgba(180, 20, 20, 0.85)";
	ctx.textAlign = "center";
	ctx.fillText("ॐ फट् स्वाहा", 256, 120);
	ctx.font = "bold 28px Cinzel, serif";
	ctx.fillText("HE WATCHES YOU", 256, 400);
	return createTextureFromCanvas(canvas, 1, 1);
}
function createStoneTileTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#1c1b19";
	ctx.fillRect(0, 0, 512, 512);
	const tileSize = 128;
	for (let y = 0; y < 512; y += tileSize) for (let x = 0; x < 512; x += tileSize) {
		const shade = (Math.random() - .5) * 18;
		const baseVal = Math.floor(35 + shade);
		ctx.fillStyle = `rgb(${baseVal},${baseVal - 2},${baseVal - 4})`;
		ctx.fillRect(x + 3, y + 3, 122, 122);
		ctx.fillStyle = "rgba(0,0,0,0.45)";
		ctx.strokeRect(x + 1, y + 1, 126, 126);
		for (let s = 0; s < 4; s++) {
			const sx = x + Math.random() * tileSize;
			const sy = y + Math.random() * tileSize;
			ctx.fillStyle = "rgba(8, 10, 8, 0.4)";
			ctx.fillRect(sx, sy, Math.random() * 8, Math.random() * 8);
		}
	}
	return createTextureFromCanvas(canvas, 4, 4);
}
function createKalapurPortraitTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	const grad = ctx.createRadialGradient(256, 300, 30, 256, 300, 320);
	grad.addColorStop(0, "#3a2e22");
	grad.addColorStop(.7, "#1b140e");
	grad.addColorStop(1, "#080503");
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, 512, 640);
	ctx.strokeStyle = "#c49746";
	ctx.lineWidth = 14;
	ctx.strokeRect(10, 10, 492, 620);
	ctx.strokeStyle = "#6e4f1a";
	ctx.lineWidth = 4;
	ctx.strokeRect(24, 24, 464, 592);
	ctx.strokeStyle = "rgba(196, 151, 70, 0.25)";
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(256, 260, 160, Math.PI, 0);
	ctx.stroke();
	ctx.fillStyle = "#110d0a";
	ctx.beginPath();
	ctx.ellipse(220, 190, 48, 38, -.1, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#453528";
	ctx.beginPath();
	ctx.ellipse(220, 240, 32, 42, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#1c1611";
	ctx.beginPath();
	ctx.moveTo(170, 290);
	ctx.lineTo(270, 290);
	ctx.lineTo(290, 500);
	ctx.lineTo(150, 500);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#15100c";
	ctx.beginPath();
	ctx.ellipse(320, 210, 42, 46, .15, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#3a2b20";
	ctx.beginPath();
	ctx.ellipse(320, 255, 26, 36, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#221914";
	ctx.beginPath();
	ctx.moveTo(275, 305);
	ctx.lineTo(375, 305);
	ctx.lineTo(395, 520);
	ctx.lineTo(260, 520);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#ff3322";
	ctx.shadowColor = "#ff2200";
	ctx.shadowBlur = 12;
	ctx.fillRect(210, 235, 4, 3);
	ctx.fillRect(230, 235, 4, 3);
	ctx.fillRect(312, 252, 4, 3);
	ctx.fillRect(328, 252, 4, 3);
	ctx.shadowBlur = 0;
	ctx.strokeStyle = "rgba(180, 30, 20, 0.35)";
	ctx.lineWidth = 2.5;
	ctx.beginPath();
	ctx.moveTo(256, 350);
	ctx.lineTo(256, 440);
	ctx.moveTo(236, 370);
	ctx.lineTo(276, 370);
	ctx.stroke();
	ctx.fillStyle = "rgba(15, 10, 5, 0.45)";
	for (let s = 0; s < 12; s++) {
		const sx = Math.random() * 512;
		const sy = Math.random() * 640;
		ctx.beginPath();
		ctx.arc(sx, sy, Math.random() * 30 + 10, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.fillStyle = "rgba(210, 180, 120, 0.7)";
	ctx.font = "bold 22px Cinzel, serif";
	ctx.textAlign = "center";
	ctx.fillText("KALAPUR GHARANA — 1924", 256, 580);
	return createTextureFromCanvas(canvas);
}
function createEmptyFrameMountTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#0f0a06";
	ctx.fillRect(0, 0, 512, 640);
	ctx.strokeStyle = "#82652e";
	ctx.lineWidth = 16;
	ctx.strokeRect(12, 12, 488, 616);
	const drawCorner = (x, y) => {
		ctx.fillStyle = "#b38e44";
		ctx.beginPath();
		ctx.arc(x, y, 24, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#423214";
		ctx.beginPath();
		ctx.arc(x, y, 8, 0, Math.PI * 2);
		ctx.fill();
	};
	drawCorner(28, 28);
	drawCorner(484, 28);
	drawCorner(28, 612);
	drawCorner(484, 612);
	ctx.strokeStyle = "rgba(150, 40, 20, 0.6)";
	ctx.lineWidth = 3;
	ctx.strokeRect(40, 40, 432, 560);
	ctx.fillStyle = "rgba(200, 160, 90, 0.5)";
	ctx.font = "22px serif";
	ctx.textAlign = "center";
	ctx.fillText("[ PLACE ANCESTOR PORTRAIT HERE ]", 256, 310);
	ctx.font = "16px serif";
	ctx.fillStyle = "rgba(220, 70, 50, 0.7)";
	ctx.fillText("THE SEAL WILL BREAK ONLY WHEN RESTORED", 256, 345);
	return createTextureFromCanvas(canvas);
}
function createDoorTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#26170d";
	ctx.fillRect(0, 0, 512, 512);
	for (let x = 0; x < 512; x += 128) {
		ctx.fillStyle = "#1e120a";
		ctx.fillRect(x + 4, 10, 120, 492);
		ctx.strokeStyle = "#0a0502";
		ctx.lineWidth = 4;
		ctx.strokeRect(x + 4, 10, 120, 492);
		for (let y = 50; y < 500; y += 90) {
			ctx.fillStyle = "#111111";
			ctx.beginPath();
			ctx.arc(x + 64, y, 10, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#444444";
			ctx.beginPath();
			ctx.arc(x + 62, y - 2, 4, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	ctx.fillStyle = "#1a0e07";
	ctx.fillRect(10, 230, 492, 50);
	ctx.strokeStyle = "#050302";
	ctx.lineWidth = 3;
	ctx.strokeRect(10, 230, 492, 50);
	return createTextureFromCanvas(canvas);
}
function createGhostFaceTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	const skinGrad = ctx.createRadialGradient(256, 240, 30, 256, 256, 270);
	skinGrad.addColorStop(0, "#d2ccc0");
	skinGrad.addColorStop(.55, "#ada596");
	skinGrad.addColorStop(1, "#5d554d");
	ctx.fillStyle = skinGrad;
	ctx.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 65; i++) {
		const mx = Math.random() * 512;
		const my = Math.random() * 512;
		const mr = 14 + Math.random() * 38;
		const g = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
		g.addColorStop(0, i % 3 === 0 ? "rgba(65, 55, 68, 0.22)" : "rgba(55, 45, 38, 0.18)");
		g.addColorStop(1, "rgba(0,0,0,0)");
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(mx, my, mr, 0, Math.PI * 2);
		ctx.fill();
	}
	const shadeHollow = (x, y, rx, ry, rot, alpha = .52) => {
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(rot);
		const g = ctx.createRadialGradient(0, 0, rx * .15, 0, 0, rx);
		g.addColorStop(0, `rgba(18, 13, 14, ${alpha})`);
		g.addColorStop(1, "rgba(18, 13, 14, 0)");
		ctx.fillStyle = g;
		ctx.scale(1, ry / rx);
		ctx.beginPath();
		ctx.arc(0, 0, rx, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	};
	shadeHollow(212, 296, 36, 24, -.35, .52);
	shadeHollow(300, 296, 36, 24, .35, .52);
	shadeHollow(194, 212, 26, 34, .1, .38);
	shadeHollow(318, 212, 26, 34, -.1, .38);
	const drawSocketShade = (cx, cy, tilt) => {
		ctx.save();
		ctx.translate(cx, cy);
		ctx.rotate(tilt);
		const sg = ctx.createRadialGradient(0, 0, 8, 0, 0, 32);
		sg.addColorStop(0, "rgba(5, 3, 4, 0.98)");
		sg.addColorStop(.55, "rgba(22, 12, 16, 0.82)");
		sg.addColorStop(1, "rgba(38, 26, 28, 0)");
		ctx.fillStyle = sg;
		ctx.beginPath();
		ctx.ellipse(0, 0, 28, 24, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	};
	drawSocketShade(226, 234, -.1);
	drawSocketShade(286, 234, .1);
	ctx.fillStyle = "rgba(218, 212, 200, 0.32)";
	ctx.fillRect(230, 162, 52, 10);
	const sindoor = ctx.createRadialGradient(256, 174, 2, 256, 174, 12);
	sindoor.addColorStop(0, "rgba(145, 16, 16, 0.92)");
	sindoor.addColorStop(1, "rgba(145, 16, 16, 0)");
	ctx.fillStyle = sindoor;
	ctx.beginPath();
	ctx.arc(256, 174, 12, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(28, 20, 18, 0.62)";
	ctx.beginPath();
	ctx.ellipse(248, 280, 5, 8, .25, 0, Math.PI * 2);
	ctx.ellipse(264, 280, 5, 8, -.25, 0, Math.PI * 2);
	ctx.fill();
	const mouthGrad = ctx.createRadialGradient(256, 344, 8, 256, 344, 34);
	mouthGrad.addColorStop(0, "#050203");
	mouthGrad.addColorStop(.6, "#22090b");
	mouthGrad.addColorStop(1, "rgba(42, 16, 16, 0)");
	ctx.fillStyle = mouthGrad;
	ctx.beginPath();
	ctx.ellipse(256, 344, 26, 28, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "rgba(84, 10, 12, 0.72)";
	ctx.lineWidth = 2;
	for (const bx of [
		222,
		232,
		280,
		290,
		240,
		272
	]) {
		const isMouth = bx === 240 || bx === 272;
		ctx.beginPath();
		ctx.moveTo(bx, isMouth ? 356 : 248);
		ctx.quadraticCurveTo(bx + (Math.random() - .5) * 6, isMouth ? 392 : 292, bx + (Math.random() - .5) * 5, isMouth ? 426 : 332);
		ctx.stroke();
	}
	ctx.strokeStyle = "rgba(32, 22, 28, 0.5)";
	ctx.lineWidth = 1.25;
	for (let i = 0; i < 32; i++) {
		let vx = 70 + Math.random() * 370;
		let vy = 90 + Math.random() * 330;
		ctx.beginPath();
		ctx.moveTo(vx, vy);
		for (let s = 0; s < 5; s++) {
			vx += (Math.random() - .5) * 34;
			vy += (Math.random() - .35) * 30;
			ctx.lineTo(vx, vy);
		}
		ctx.stroke();
	}
	return createTextureFromCanvas(canvas);
}
function createGhostFaceBumpTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#808080";
	ctx.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 1600; i++) {
		const v = 112 + Math.floor(Math.random() * 32);
		ctx.fillStyle = `rgb(${v},${v},${v})`;
		ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
	}
	ctx.strokeStyle = "#383838";
	ctx.lineWidth = 2.5;
	for (let w = 0; w < 5; w++) {
		ctx.beginPath();
		ctx.moveTo(150, 118 + w * 12);
		ctx.quadraticCurveTo(256, 126 + w * 12, 362, 118 + w * 12);
		ctx.stroke();
	}
	ctx.strokeStyle = "#242424";
	ctx.lineWidth = 1.6;
	for (let c = 0; c < 26; c++) {
		let x = 90 + Math.random() * 332;
		let y = 90 + Math.random() * 332;
		ctx.beginPath();
		ctx.moveTo(x, y);
		for (let s = 0; s < 4; s++) {
			x += (Math.random() - .5) * 32;
			y += (Math.random() - .4) * 28;
			ctx.lineTo(x, y);
		}
		ctx.stroke();
	}
	return createDataTextureFromCanvas(canvas);
}
function createGhostSariTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	const grad = ctx.createLinearGradient(0, 0, 0, 512);
	grad.addColorStop(0, "#d2cbbd");
	grad.addColorStop(.55, "#b8b0a0");
	grad.addColorStop(.85, "#6e6559");
	grad.addColorStop(1, "#2d2620");
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, 512, 512);
	for (let x = 0; x < 512; x += 3) {
		ctx.fillStyle = x % 6 === 0 ? "rgba(255,255,255,0.06)" : "rgba(20,16,12,0.09)";
		ctx.fillRect(x, 0, 1.5, 512);
	}
	for (let y = 0; y < 512; y += 4) {
		ctx.fillStyle = "rgba(0,0,0,0.05)";
		ctx.fillRect(0, y, 512, 1);
	}
	ctx.fillStyle = "rgba(92, 22, 24, 0.72)";
	ctx.fillRect(0, 405, 512, 26);
	ctx.fillStyle = "rgba(138, 102, 42, 0.45)";
	ctx.fillRect(0, 402, 512, 4);
	ctx.fillRect(0, 430, 512, 3);
	for (let s = 0; s < 35; s++) {
		const sx = Math.random() * 512;
		const sy = 180 + Math.random() * 320;
		const sr = 18 + Math.random() * 48;
		const sg = ctx.createRadialGradient(sx, sy, 3, sx, sy, sr);
		sg.addColorStop(0, "rgba(28, 22, 18, 0.42)");
		sg.addColorStop(1, "rgba(28, 22, 18, 0)");
		ctx.fillStyle = sg;
		ctx.beginPath();
		ctx.arc(sx, sy, sr, 0, Math.PI * 2);
		ctx.fill();
	}
	return createTextureFromCanvas(canvas, 2, 1);
}
function createGhostShroudAlphaTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, 512, 512);
	ctx.fillStyle = "#000000";
	ctx.beginPath();
	ctx.moveTo(0, 512);
	for (let x = 0; x <= 512; x += 8) {
		const tearHeight = 415 + Math.sin(x * .08) * 28 + Math.sin(x * .27) * 22 + (Math.random() - .5) * 24;
		ctx.lineTo(x, tearHeight);
	}
	ctx.lineTo(512, 512);
	ctx.closePath();
	ctx.fill();
	for (let t = 0; t < 26; t++) {
		const tx = Math.random() * 512;
		const ty = 355 + Math.random() * 80;
		ctx.beginPath();
		ctx.ellipse(tx, ty, 3 + Math.random() * 6, 22 + Math.random() * 35, (Math.random() - .5) * .25, 0, Math.PI * 2);
		ctx.fill();
	}
	return createDataTextureFromCanvas(canvas, 2, 1);
}
function createCarpetTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#3a0c0e";
	ctx.fillRect(0, 0, 512, 512);
	ctx.strokeStyle = "#9c742a";
	ctx.lineWidth = 18;
	ctx.strokeRect(16, 16, 480, 480);
	ctx.strokeStyle = "#1e0506";
	ctx.lineWidth = 6;
	ctx.strokeRect(32, 32, 448, 448);
	ctx.strokeStyle = "#c49746";
	ctx.lineWidth = 4;
	ctx.strokeRect(42, 42, 428, 428);
	const cx = 256;
	const cy = 256;
	ctx.fillStyle = "#63181b";
	ctx.beginPath();
	ctx.arc(cx, cy, 110, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "#d4aa55";
	ctx.lineWidth = 5;
	ctx.beginPath();
	ctx.arc(cx, cy, 95, 0, Math.PI * 2);
	ctx.stroke();
	for (let p = 0; p < 12; p++) {
		const angle = p / 12 * Math.PI * 2;
		const px = cx + Math.cos(angle) * 70;
		const py = cy + Math.sin(angle) * 70;
		ctx.fillStyle = "#825c21";
		ctx.beginPath();
		ctx.ellipse(px, py, 18, 10, angle, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#ebd08d";
		ctx.lineWidth = 2;
		ctx.stroke();
	}
	const drawSpandrel = (x, y, rot) => {
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(rot);
		ctx.fillStyle = "#541416";
		ctx.beginPath();
		ctx.arc(0, 0, 85, 0, Math.PI / 2);
		ctx.lineTo(0, 0);
		ctx.fill();
		ctx.strokeStyle = "#d4aa55";
		ctx.lineWidth = 3;
		ctx.stroke();
		ctx.restore();
	};
	drawSpandrel(46, 46, 0);
	drawSpandrel(466, 46, Math.PI / 2);
	drawSpandrel(466, 466, Math.PI);
	drawSpandrel(46, 466, -Math.PI / 2);
	for (let d = 0; d < 25; d++) {
		const dx = Math.random() * 512;
		const dy = Math.random() * 512;
		ctx.fillStyle = "rgba(10, 4, 3, 0.4)";
		ctx.beginPath();
		ctx.arc(dx, dy, Math.random() * 14 + 4, 0, Math.PI * 2);
		ctx.fill();
	}
	return createTextureFromCanvas(canvas, 1, 1);
}
function createWindowRainTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 384;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#080c12";
	ctx.fillRect(0, 0, 256, 384);
	ctx.strokeStyle = "#2b1a10";
	ctx.lineWidth = 14;
	ctx.strokeRect(0, 0, 256, 384);
	ctx.beginPath();
	ctx.moveTo(128, 0);
	ctx.lineTo(128, 384);
	ctx.moveTo(0, 192);
	ctx.lineTo(256, 192);
	ctx.stroke();
	ctx.strokeStyle = "#2b1a10";
	ctx.lineWidth = 10;
	ctx.beginPath();
	ctx.arc(128, 120, 110, Math.PI, 0);
	ctx.stroke();
	ctx.strokeStyle = "rgba(160, 190, 220, 0.35)";
	ctx.lineWidth = 1.5;
	for (let r = 0; r < 24; r++) {
		let rx = Math.random() * 240 + 8;
		let ry = Math.random() * 100;
		ctx.beginPath();
		ctx.moveTo(rx, ry);
		for (let s = 0; s < 5; s++) {
			rx += (Math.random() - .45) * 8;
			ry += Math.random() * 50 + 20;
			ctx.lineTo(rx, ry);
		}
		ctx.stroke();
	}
	return createTextureFromCanvas(canvas);
}
function createAncestorGalleryTexture(index = 0) {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 320;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#120d09";
	ctx.fillRect(0, 0, 256, 320);
	ctx.strokeStyle = "#a68037";
	ctx.lineWidth = 12;
	ctx.strokeRect(6, 6, 244, 308);
	ctx.strokeStyle = "#4a3715";
	ctx.lineWidth = 3;
	ctx.strokeRect(15, 15, 226, 290);
	const grad = ctx.createRadialGradient(128, 140, 10, 128, 140, 140);
	grad.addColorStop(0, "#2e241b");
	grad.addColorStop(1, "#080503");
	ctx.fillStyle = grad;
	ctx.fillRect(20, 20, 216, 280);
	ctx.fillStyle = "#1c1510";
	ctx.beginPath();
	ctx.ellipse(128, 130, 36, 46, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.moveTo(70, 220);
	ctx.lineTo(186, 220);
	ctx.lineTo(210, 290);
	ctx.lineTo(46, 290);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = index % 2 === 0 ? "#ff3311" : "#ddaa44";
	ctx.shadowColor = "#ff2200";
	ctx.shadowBlur = 8;
	ctx.fillRect(116, 125, 4, 3);
	ctx.fillRect(136, 125, 4, 3);
	ctx.shadowBlur = 0;
	return createTextureFromCanvas(canvas);
}
function createTatyaPlaidShirtTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#cc1b16";
	ctx.fillRect(0, 0, 512, 512);
	const step = 64;
	ctx.fillStyle = "rgba(20, 42, 110, 0.92)";
	for (let x = 0; x < 512; x += step) {
		ctx.fillRect(x, 0, 14, 512);
		ctx.fillRect(0, x, 512, 14);
	}
	ctx.fillStyle = "rgba(10, 14, 24, 0.78)";
	for (let x = 14; x < 512; x += step) {
		ctx.fillRect(x, 0, 5, 512);
		ctx.fillRect(0, x, 512, 5);
	}
	for (let x = 32; x < 512; x += step) {
		ctx.fillStyle = "#facc15";
		ctx.fillRect(x, 0, 2.5, 512);
		ctx.fillRect(0, x, 512, 2.5);
		ctx.fillStyle = "rgba(255, 252, 245, 0.9)";
		ctx.fillRect(x + 7, 0, 1.8, 512);
		ctx.fillRect(0, x + 7, 512, 1.8);
	}
	ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
	for (let i = 0; i < 512; i += 3) {
		ctx.fillRect(i, 0, 1, 512);
		ctx.fillRect(0, i, 512, 1);
	}
	return createTextureFromCanvas(canvas, 2, 2);
}
function createTatyaFabricBumpTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#808080";
	ctx.fillRect(0, 0, 256, 256);
	for (let y = 0; y < 256; y += 3) for (let x = 0; x < 256; x += 3) {
		const twill = (x + y) % 6 === 0 ? 162 : 98;
		ctx.fillStyle = `rgb(${twill},${twill},${twill})`;
		ctx.fillRect(x, y, 2, 2);
	}
	return createDataTextureFromCanvas(canvas, 4, 4);
}
function createTatyaDenimTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#18378f";
	ctx.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 512; i += 2) {
		ctx.fillStyle = i % 4 === 0 ? "rgba(255, 255, 255, 0.045)" : "rgba(6, 12, 34, 0.14)";
		ctx.fillRect(i, 0, 1, 512);
		ctx.fillRect(0, i, 512, 1);
	}
	const kneeFade = ctx.createRadialGradient(256, 240, 20, 256, 240, 170);
	kneeFade.addColorStop(0, "rgba(64, 108, 212, 0.22)");
	kneeFade.addColorStop(1, "rgba(10, 18, 48, 0.3)");
	ctx.fillStyle = kneeFade;
	ctx.fillRect(0, 0, 512, 512);
	const hemDirt = ctx.createLinearGradient(0, 390, 0, 512);
	hemDirt.addColorStop(0, "rgba(0,0,0,0)");
	hemDirt.addColorStop(1, "rgba(14, 10, 8, 0.65)");
	ctx.fillStyle = hemDirt;
	ctx.fillRect(0, 390, 512, 122);
	return createTextureFromCanvas(canvas, 1, 1);
}
function createTatyaDollFaceTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	const baseGrad = ctx.createRadialGradient(256, 242, 48, 256, 256, 290);
	baseGrad.addColorStop(0, "#fae0d6");
	baseGrad.addColorStop(.62, "#f2c7b8");
	baseGrad.addColorStop(1, "#cf9484");
	ctx.fillStyle = baseGrad;
	ctx.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 28; i++) {
		const px = 120 + Math.random() * 272;
		const py = 120 + Math.random() * 272;
		const pr = 14 + Math.random() * 26;
		const mg = ctx.createRadialGradient(px, py, 2, px, py, pr);
		mg.addColorStop(0, "rgba(255, 232, 224, 0.14)");
		mg.addColorStop(1, "rgba(0,0,0,0)");
		ctx.fillStyle = mg;
		ctx.beginPath();
		ctx.arc(px, py, pr, 0, Math.PI * 2);
		ctx.fill();
	}
	for (const cx of [206, 306]) {
		const cheek = ctx.createRadialGradient(cx, 266, 4, cx, 266, 38);
		cheek.addColorStop(0, "rgba(228, 118, 114, 0.24)");
		cheek.addColorStop(.6, "rgba(228, 118, 114, 0.08)");
		cheek.addColorStop(1, "rgba(228, 118, 114, 0)");
		ctx.fillStyle = cheek;
		ctx.beginPath();
		ctx.arc(cx, 266, 38, 0, Math.PI * 2);
		ctx.fill();
	}
	for (const ex of [224, 288]) {
		const eyeAO = ctx.createRadialGradient(ex, 232, 9, ex, 232, 26);
		eyeAO.addColorStop(0, "rgba(98, 28, 24, 0.48)");
		eyeAO.addColorStop(.65, "rgba(138, 56, 48, 0.20)");
		eyeAO.addColorStop(1, "rgba(138, 56, 48, 0)");
		ctx.fillStyle = eyeAO;
		ctx.beginPath();
		ctx.ellipse(ex, 232, 24, 19, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	const chinShade = ctx.createRadialGradient(256, 342, 4, 256, 342, 28);
	chinShade.addColorStop(0, "rgba(148, 72, 62, 0.16)");
	chinShade.addColorStop(1, "rgba(148, 72, 62, 0)");
	ctx.fillStyle = chinShade;
	ctx.beginPath();
	ctx.arc(256, 342, 28, 0, Math.PI * 2);
	ctx.fill();
	return createTextureFromCanvas(canvas);
}
function createTatyaSkinBumpTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#808080";
	ctx.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 1600; i++) {
		const v = 122 + Math.floor(Math.random() * 14);
		ctx.fillStyle = `rgb(${v},${v},${v})`;
		ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
	}
	return createDataTextureFromCanvas(canvas);
}
function createTatyaHairTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#7c2912";
	ctx.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 900; i++) {
		const x = Math.random() * 256;
		const y = Math.random() * 256;
		const len = 6 + Math.random() * 12;
		const ang = Math.random() * Math.PI * 2;
		ctx.strokeStyle = i % 3 === 0 ? "#a13f1c" : i % 2 === 0 ? "#5c1a09" : "#8d3014";
		ctx.lineWidth = 1.6;
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
		ctx.stroke();
	}
	return createTextureFromCanvas(canvas, 2, 2);
}
function createTatyaWallPhotoTexture() {
	const texture = new TextureLoader().load(`./assets/aistudio/image_476c18a2.png`, (tex) => {
		tex.colorSpace = SRGBColorSpace;
		tex.generateMipmaps = true;
		tex.needsUpdate = true;
	}, void 0, () => {
		console.warn("Tatya image fallback to canvas");
	});
	texture.colorSpace = SRGBColorSpace;
	return texture;
}
function createAnnabelleDollTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	const bg = ctx.createRadialGradient(256, 280, 20, 256, 320, 360);
	bg.addColorStop(0, "#2d1814");
	bg.addColorStop(.5, "#150908");
	bg.addColorStop(1, "#050202");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, 512, 640);
	ctx.strokeStyle = "#854d0e";
	ctx.lineWidth = 12;
	ctx.strokeRect(8, 8, 496, 624);
	ctx.strokeStyle = "#451a03";
	ctx.lineWidth = 4;
	ctx.strokeRect(20, 20, 472, 600);
	ctx.fillStyle = "#6b3012";
	ctx.beginPath();
	ctx.ellipse(140, 260, 32, 100, .25, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.ellipse(372, 260, 32, 100, -.25, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#b91c1c";
	ctx.beginPath();
	ctx.arc(130, 340, 16, 0, Math.PI * 2);
	ctx.arc(382, 340, 16, 0, Math.PI * 2);
	ctx.fill();
	ctx.beginPath();
	ctx.arc(256, 170, 85, Math.PI, 0);
	ctx.fill();
	ctx.fillStyle = "#e2ded5";
	ctx.beginPath();
	ctx.moveTo(180, 370);
	ctx.lineTo(130, 600);
	ctx.lineTo(382, 600);
	ctx.lineTo(332, 370);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#cfc9be";
	ctx.beginPath();
	ctx.arc(256, 365, 55, 0, Math.PI);
	ctx.fill();
	ctx.fillStyle = "#991b1b";
	ctx.fillRect(155, 480, 202, 28);
	ctx.fillStyle = "#dc2626";
	ctx.beginPath();
	ctx.arc(256, 494, 18, 0, Math.PI * 2);
	ctx.fill();
	const faceGrad = ctx.createRadialGradient(256, 260, 10, 256, 260, 95);
	faceGrad.addColorStop(0, "#fffbf5");
	faceGrad.addColorStop(.7, "#f7eee1");
	faceGrad.addColorStop(1, "#dfcebb");
	ctx.fillStyle = faceGrad;
	ctx.beginPath();
	ctx.ellipse(256, 265, 78, 92, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(239, 68, 68, 0.28)";
	ctx.beginPath();
	ctx.arc(195, 290, 22, 0, Math.PI * 2);
	ctx.arc(317, 290, 22, 0, Math.PI * 2);
	ctx.fill();
	const drawAnnabelleEye = (x, y) => {
		ctx.fillStyle = "rgba(60, 25, 25, 0.45)";
		ctx.beginPath();
		ctx.arc(x, y, 24, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#f8fafc";
		ctx.beginPath();
		ctx.arc(x, y, 16, 0, Math.PI * 2);
		ctx.fill();
		const iris = ctx.createRadialGradient(x, y, 2, x, y, 13);
		iris.addColorStop(0, "#38bdf8");
		iris.addColorStop(.7, "#0284c7");
		iris.addColorStop(1, "#082f49");
		ctx.fillStyle = iris;
		ctx.beginPath();
		ctx.arc(x, y, 12, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#000000";
		ctx.beginPath();
		ctx.arc(x, y, 6.5, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(x - 3, y - 3, 3.5, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#1e1b18";
		ctx.lineWidth = 2;
		for (let l = -4; l <= 4; l++) {
			ctx.beginPath();
			ctx.moveTo(x + l * 4, y - 16);
			ctx.lineTo(x + l * 5.5, y - 24);
			ctx.stroke();
		}
	};
	drawAnnabelleEye(208, 245);
	drawAnnabelleEye(304, 245);
	ctx.strokeStyle = "#522915";
	ctx.lineWidth = 3.5;
	ctx.beginPath();
	ctx.arc(208, 235, 24, Math.PI + .3, -.3);
	ctx.stroke();
	ctx.beginPath();
	ctx.arc(304, 235, 24, Math.PI + .3, -.3);
	ctx.stroke();
	ctx.fillStyle = "#d4b79b";
	ctx.beginPath();
	ctx.arc(256, 280, 5, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#b91c1c";
	ctx.beginPath();
	ctx.moveTo(215, 318);
	ctx.quadraticCurveTo(256, 345, 297, 318);
	ctx.quadraticCurveTo(256, 328, 215, 318);
	ctx.fill();
	ctx.strokeStyle = "#7f1d1d";
	ctx.lineWidth = 2.5;
	ctx.stroke();
	ctx.strokeStyle = "rgba(78, 42, 28, 0.65)";
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(225, 270);
	ctx.lineTo(210, 305);
	ctx.lineTo(218, 325);
	ctx.lineTo(200, 345);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(280, 205);
	ctx.lineTo(295, 235);
	ctx.lineTo(320, 248);
	ctx.stroke();
	ctx.fillStyle = "rgba(153, 27, 27, 0.75)";
	ctx.fillRect(206, 260, 3.5, 55);
	ctx.font = "bold 22px Cinzel, serif";
	ctx.fillStyle = "#d97706";
	ctx.textAlign = "center";
	ctx.fillText("ANNABELLE • 1888", 256, 615);
	return createTextureFromCanvas(canvas);
}
function createCursedDollFamilyTexture(index = 0) {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	const bgGrad = ctx.createRadialGradient(256, 280, 30, 256, 300, 350);
	bgGrad.addColorStop(0, "#221515");
	bgGrad.addColorStop(.6, "#110b0b");
	bgGrad.addColorStop(1, "#040202");
	ctx.fillStyle = bgGrad;
	ctx.fillRect(0, 0, 512, 640);
	ctx.strokeStyle = index % 2 === 0 ? "#b45309" : "#991b1b";
	ctx.lineWidth = 12;
	ctx.strokeRect(10, 10, 492, 620);
	ctx.strokeStyle = "#3f1f10";
	ctx.lineWidth = 4;
	ctx.strokeRect(22, 22, 468, 596);
	if (index === 0) {
		ctx.font = "bold 20px Cinzel, serif";
		ctx.fillStyle = "#e2e8f0";
		ctx.textAlign = "center";
		ctx.fillText("THE DOLL FAMILY", 256, 50);
		ctx.fillStyle = "#450a0a";
		ctx.fillRect(80, 320, 352, 190);
		ctx.fillStyle = "#7f1d1d";
		ctx.fillRect(90, 330, 332, 70);
		ctx.fillStyle = "#1e3a8a";
		ctx.fillRect(125, 420, 85, 110);
		ctx.fillStyle = "#b91c1c";
		ctx.fillRect(115, 300, 105, 130);
		ctx.strokeStyle = "#facc15";
		ctx.lineWidth = 2.5;
		ctx.strokeRect(125, 310, 85, 110);
		ctx.fillStyle = "#fed7aa";
		ctx.beginPath();
		ctx.arc(165, 230, 48, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#991b1b";
		ctx.beginPath();
		ctx.arc(165, 205, 54, Math.PI, 0);
		ctx.fill();
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(150, 230, 10, 0, Math.PI * 2);
		ctx.arc(180, 230, 10, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#000000";
		ctx.beginPath();
		ctx.arc(150, 230, 5, 0, Math.PI * 2);
		ctx.arc(180, 230, 5, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#dc2626";
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.arc(165, 250, 18, .2, Math.PI - .2);
		ctx.stroke();
		ctx.fillStyle = "#f1f5f9";
		ctx.fillRect(295, 320, 100, 190);
		ctx.fillStyle = "#dc2626";
		ctx.fillRect(300, 410, 90, 18);
		ctx.fillStyle = "#ffedd5";
		ctx.beginPath();
		ctx.arc(345, 240, 44, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#78350f";
		ctx.beginPath();
		ctx.arc(345, 220, 48, Math.PI, 0);
		ctx.fill();
		ctx.fillRect(295, 240, 16, 90);
		ctx.fillRect(380, 240, 16, 90);
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(330, 240, 9, 0, Math.PI * 2);
		ctx.arc(360, 240, 9, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#0284c7";
		ctx.beginPath();
		ctx.arc(330, 240, 5, 0, Math.PI * 2);
		ctx.arc(360, 240, 5, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#b91c1c";
		ctx.beginPath();
		ctx.arc(345, 262, 7, 0, Math.PI);
		ctx.fill();
		ctx.fillStyle = "#475569";
		ctx.fillRect(225, 240, 62, 110);
		ctx.fillStyle = "#f8fafc";
		ctx.beginPath();
		ctx.arc(256, 175, 28, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#000000";
		ctx.beginPath();
		ctx.arc(247, 175, 4, 0, Math.PI * 2);
		ctx.arc(265, 175, 4, 0, Math.PI * 2);
		ctx.fill();
		ctx.font = "16px Cinzel, serif";
		ctx.fillStyle = "#94a3b8";
		ctx.fillText("TATYA & ANNABELLE • UNITED IN CURSE", 256, 590);
	} else if (index === 1) {
		ctx.font = "bold 20px Cinzel, serif";
		ctx.fillStyle = "#f87171";
		ctx.textAlign = "center";
		ctx.fillText("THE CURSED TWINS", 256, 50);
		for (const tx of [180, 332]) {
			ctx.fillStyle = "#e2e8f0";
			ctx.beginPath();
			ctx.moveTo(tx - 35, 330);
			ctx.lineTo(tx - 65, 540);
			ctx.lineTo(tx + 65, 540);
			ctx.lineTo(tx + 35, 330);
			ctx.fill();
			ctx.fillStyle = "rgba(185, 28, 28, 0.7)";
			ctx.beginPath();
			ctx.arc(tx - 15, 420, 10, 0, Math.PI * 2);
			ctx.arc(tx + 20, 470, 14, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#f8fafc";
			ctx.beginPath();
			ctx.arc(tx, 240, 48, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#0f172a";
			ctx.beginPath();
			ctx.arc(tx, 220, 52, Math.PI, 0);
			ctx.fill();
			ctx.fillRect(tx - 52, 220, 15, 120);
			ctx.fillRect(tx + 37, 220, 15, 120);
			ctx.fillStyle = "#000000";
			ctx.beginPath();
			ctx.arc(tx - 18, 240, 11, 0, Math.PI * 2);
			ctx.arc(tx + 18, 240, 11, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#b91c1c";
			ctx.fillRect(tx - 20, 250, 4, 35);
			ctx.fillRect(tx + 16, 250, 4, 35);
			ctx.strokeStyle = "#475569";
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.moveTo(tx - 15, 270);
			ctx.lineTo(tx + 15, 270);
			ctx.stroke();
		}
		ctx.strokeStyle = "#f8fafc";
		ctx.lineWidth = 10;
		ctx.beginPath();
		ctx.moveTo(215, 360);
		ctx.lineTo(256, 385);
		ctx.lineTo(297, 360);
		ctx.stroke();
		ctx.font = "16px Cinzel, serif";
		ctx.fillStyle = "#f87171";
		ctx.fillText("COME PLAY WITH US FOREVER", 256, 590);
	} else {
		ctx.font = "bold 20px Cinzel, serif";
		ctx.fillStyle = "#fbbf24";
		ctx.textAlign = "center";
		ctx.fillText("THE PUPPET MASTER", 256, 50);
		ctx.fillStyle = "#1c1917";
		ctx.beginPath();
		ctx.arc(256, 180, 65, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillRect(170, 240, 172, 320);
		ctx.fillStyle = "#facc15";
		ctx.beginPath();
		ctx.arc(236, 180, 7, 0, Math.PI * 2);
		ctx.arc(276, 180, 7, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
		ctx.lineWidth = 1.5;
		for (const sx of [
			120,
			160,
			200,
			312,
			352,
			392
		]) {
			ctx.beginPath();
			ctx.moveTo(256, 280);
			ctx.lineTo(sx, 500);
			ctx.stroke();
		}
		ctx.fillStyle = "#7f1d1d";
		ctx.fillRect(130, 430, 50, 70);
		ctx.fillStyle = "#0284c7";
		ctx.fillRect(330, 430, 50, 70);
		ctx.font = "16px Rozha One, serif";
		ctx.fillStyle = "#fbbf24";
		ctx.fillText("ॐ फट् स्वाहा • MASTER OF THE CURSE", 256, 590);
	}
	ctx.strokeStyle = "rgba(0,0,0,0.45)";
	ctx.lineWidth = 1.5;
	for (let c = 0; c < 8; c++) {
		ctx.beginPath();
		ctx.moveTo(Math.random() * 512, Math.random() * 640);
		ctx.lineTo(Math.random() * 512, Math.random() * 640);
		ctx.stroke();
	}
	return createTextureFromCanvas(canvas);
}
function createTatyaCloseupEyesTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	const bg = ctx.createRadialGradient(256, 260, 20, 256, 320, 360);
	bg.addColorStop(0, "#3f0d0c");
	bg.addColorStop(.5, "#1e0505");
	bg.addColorStop(1, "#050101");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, 512, 640);
	ctx.strokeStyle = "#b91c1c";
	ctx.lineWidth = 10;
	ctx.strokeRect(10, 10, 492, 620);
	ctx.strokeStyle = "#f59e0b";
	ctx.lineWidth = 3;
	ctx.strokeRect(22, 22, 468, 596);
	ctx.fillStyle = "#0a0a0a";
	for (let i = 0; i < 40; i++) {
		const angle = i / 40 * Math.PI * 2;
		const len = 140 + Math.sin(i * 3) * 35;
		ctx.beginPath();
		ctx.moveTo(256 + Math.cos(angle) * 110, 240 + Math.sin(angle) * 110);
		ctx.lineTo(256 + Math.cos(angle) * len, 240 + Math.sin(angle) * len);
		ctx.lineWidth = 9;
		ctx.stroke();
	}
	const headGrad = ctx.createRadialGradient(256, 240, 30, 256, 240, 120);
	headGrad.addColorStop(0, "#fde68a");
	headGrad.addColorStop(.6, "#f59e0b");
	headGrad.addColorStop(1, "#92400e");
	ctx.fillStyle = headGrad;
	ctx.beginPath();
	ctx.ellipse(256, 250, 115, 135, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#dc2626";
	ctx.beginPath();
	ctx.ellipse(256, 155, 12, 26, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#fef08a";
	ctx.beginPath();
	ctx.arc(256, 172, 5, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "#18181b";
	ctx.lineWidth = 10;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(140, 195);
	ctx.quadraticCurveTo(190, 160, 240, 190);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(372, 195);
	ctx.quadraticCurveTo(322, 160, 272, 190);
	ctx.stroke();
	const drawDemonEye = (cx, cy) => {
		ctx.fillStyle = "#fffbeb";
		ctx.beginPath();
		ctx.ellipse(cx, cy, 45, 38, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#450a0a";
		ctx.lineWidth = 5;
		ctx.stroke();
		ctx.strokeStyle = "rgba(220, 38, 38, 0.6)";
		ctx.lineWidth = 1.5;
		for (let v = 0; v < 6; v++) {
			ctx.beginPath();
			ctx.moveTo(cx, cy);
			const va = v / 6 * Math.PI * 2;
			ctx.lineTo(cx + Math.cos(va) * 38, cy + Math.sin(va) * 32);
			ctx.stroke();
		}
		const irisGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
		irisGrad.addColorStop(0, "#fef08a");
		irisGrad.addColorStop(.3, "#ef4444");
		irisGrad.addColorStop(.8, "#991b1b");
		irisGrad.addColorStop(1, "#450a0a");
		ctx.fillStyle = irisGrad;
		ctx.beginPath();
		ctx.arc(cx, cy, 22, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#000000";
		ctx.beginPath();
		ctx.arc(cx, cy, 10, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#ff0000";
		ctx.shadowColor = "#ff0000";
		ctx.shadowBlur = 15;
		ctx.beginPath();
		ctx.arc(cx, cy, 4, 0, Math.PI * 2);
		ctx.fill();
		ctx.shadowBlur = 0;
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(cx - 7, cy - 7, 5, 0, Math.PI * 2);
		ctx.fill();
	};
	drawDemonEye(190, 230);
	drawDemonEye(322, 230);
	ctx.fillStyle = "#b45309";
	ctx.beginPath();
	ctx.moveTo(256, 215);
	ctx.lineTo(274, 285);
	ctx.lineTo(238, 285);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#1c1917";
	ctx.beginPath();
	ctx.ellipse(256, 335, 75, 45, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#fef3c7";
	for (let t = -4; t <= 4; t++) {
		ctx.beginPath();
		ctx.moveTo(256 + t * 14 - 5, 305);
		ctx.lineTo(256 + t * 14 + 5, 305);
		ctx.lineTo(256 + t * 14, 325);
		ctx.closePath();
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(256 + t * 14 - 5, 365);
		ctx.lineTo(256 + t * 14 + 5, 365);
		ctx.lineTo(256 + t * 14, 345);
		ctx.closePath();
		ctx.fill();
	}
	ctx.strokeStyle = "#dc2626";
	ctx.lineWidth = 8;
	ctx.beginPath();
	ctx.moveTo(170, 325);
	ctx.quadraticCurveTo(256, 400, 342, 325);
	ctx.stroke();
	ctx.fillStyle = "#1d4ed8";
	ctx.beginPath();
	ctx.moveTo(256, 435);
	ctx.lineTo(190, 415);
	ctx.lineTo(190, 465);
	ctx.closePath();
	ctx.fill();
	ctx.beginPath();
	ctx.moveTo(256, 435);
	ctx.lineTo(322, 415);
	ctx.lineTo(322, 465);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#2563eb";
	ctx.beginPath();
	ctx.arc(256, 435, 14, 0, Math.PI * 2);
	ctx.fill();
	ctx.font = "bold 22px Cinzel, serif";
	ctx.textAlign = "center";
	ctx.fillStyle = "#ef4444";
	ctx.shadowColor = "#000000";
	ctx.shadowBlur = 6;
	ctx.fillText("TATYA VINCHOO", 256, 545);
	ctx.font = "italic 16px Rozha One, serif";
	ctx.fillStyle = "#fbbf24";
	ctx.fillText("ॐ भग भुगे भगनी भागोदरी... ॐ फट् स्वाहा", 256, 580);
	return createTextureFromCanvas(canvas);
}
function createTatyaDaggerPortraitTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	const bg = ctx.createLinearGradient(0, 0, 512, 640);
	bg.addColorStop(0, "#09090b");
	bg.addColorStop(.5, "#18181b");
	bg.addColorStop(1, "#27272a");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, 512, 640);
	ctx.strokeStyle = "#d97706";
	ctx.lineWidth = 12;
	ctx.strokeRect(6, 6, 500, 628);
	ctx.fillStyle = "rgba(224, 242, 254, 0.12)";
	ctx.beginPath();
	ctx.moveTo(100, 0);
	ctx.lineTo(380, 0);
	ctx.lineTo(480, 640);
	ctx.lineTo(160, 640);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#1e3a8a";
	ctx.fillRect(200, 420, 45, 140);
	ctx.fillRect(265, 420, 45, 140);
	ctx.fillStyle = "#09090b";
	ctx.fillRect(190, 550, 55, 35);
	ctx.fillRect(265, 550, 55, 35);
	ctx.fillStyle = "#b91c1c";
	ctx.fillRect(170, 270, 170, 160);
	ctx.fillStyle = "#f59e0b";
	for (let x = 180; x < 330; x += 25) ctx.fillRect(x, 270, 5, 160);
	for (let y = 280; y < 420; y += 25) ctx.fillRect(170, y, 170, 5);
	ctx.fillStyle = "#1d4ed8";
	ctx.fillRect(205, 270, 24, 150);
	ctx.fillRect(280, 270, 24, 150);
	ctx.fillStyle = "#fbbf24";
	ctx.fillRect(208, 360, 18, 14);
	ctx.fillRect(283, 360, 18, 14);
	ctx.fillStyle = "#fed7aa";
	ctx.beginPath();
	ctx.arc(256, 210, 65, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#18181b";
	for (let h = 0; h < 25; h++) {
		const ha = h / 25 * Math.PI;
		ctx.beginPath();
		ctx.moveTo(256 + Math.cos(ha + Math.PI) * 60, 200 + Math.sin(ha + Math.PI) * 55);
		ctx.lineTo(256 + Math.cos(ha + Math.PI) * 95, 160 + Math.sin(ha + Math.PI) * 80);
		ctx.lineWidth = 7;
		ctx.stroke();
	}
	ctx.fillStyle = "#ef4444";
	ctx.beginPath();
	ctx.arc(235, 205, 10, 0, Math.PI * 2);
	ctx.arc(277, 205, 10, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#ffffff";
	ctx.beginPath();
	ctx.arc(235, 205, 3, 0, Math.PI * 2);
	ctx.arc(277, 205, 3, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "#dc2626";
	ctx.lineWidth = 5;
	ctx.beginPath();
	ctx.arc(256, 235, 25, .2, Math.PI - .2);
	ctx.stroke();
	ctx.fillStyle = "#fed7aa";
	ctx.beginPath();
	ctx.arc(380, 270, 16, 0, Math.PI * 2);
	ctx.fill();
	ctx.save();
	ctx.translate(385, 260);
	ctx.rotate(-.4);
	ctx.fillStyle = "#d97706";
	ctx.fillRect(-8, 0, 16, 35);
	ctx.fillRect(-18, 0, 36, 8);
	ctx.fillStyle = "#e2e8f0";
	ctx.beginPath();
	ctx.moveTo(-6, 0);
	ctx.quadraticCurveTo(0, -90, 35, -120);
	ctx.quadraticCurveTo(6, -80, 6, 0);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#b91c1c";
	ctx.beginPath();
	ctx.moveTo(20, -100);
	ctx.lineTo(35, -120);
	ctx.lineTo(28, -95);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#dc2626";
	ctx.beginPath();
	ctx.arc(36, -70, 4, 0, Math.PI * 2);
	ctx.arc(38, -40, 5, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
	ctx.font = "bold 18px Cinzel, serif";
	ctx.textAlign = "center";
	ctx.fillStyle = "#fca5a5";
	ctx.fillText("NIGHT OF 14TH OCTOBER", 256, 600);
	return createTextureFromCanvas(canvas);
}
function createTatyaVintageArchiveTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#e7d8bf";
	ctx.fillRect(0, 0, 512, 640);
	const vignette = ctx.createRadialGradient(256, 320, 150, 256, 320, 360);
	vignette.addColorStop(0, "rgba(120, 70, 30, 0)");
	vignette.addColorStop(.8, "rgba(80, 40, 15, 0.45)");
	vignette.addColorStop(1, "rgba(40, 18, 5, 0.85)");
	ctx.fillStyle = vignette;
	ctx.fillRect(0, 0, 512, 640);
	ctx.fillStyle = "#451a03";
	ctx.font = "bold 20px monospace";
	ctx.textAlign = "center";
	ctx.fillText("KALAPUR POLICE ARCHIVES • 1924", 256, 45);
	ctx.font = "14px monospace";
	ctx.fillText("CASE NO. 77/OCT • EXHIBIT A: CURSED ARTIFACT", 256, 70);
	ctx.fillStyle = "#1c1917";
	ctx.fillRect(76, 96, 360, 420);
	ctx.fillStyle = "#d6c4a8";
	ctx.fillRect(80, 100, 352, 412);
	ctx.fillStyle = "#443833";
	ctx.beginPath();
	ctx.arc(256, 230, 60, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#1c1917";
	for (let i = 0; i < 20; i++) {
		const a = i / 20 * Math.PI;
		ctx.fillRect(256 + Math.cos(a + Math.PI) * 55, 200 + Math.sin(a + Math.PI) * 45, 10, 25);
	}
	ctx.fillStyle = "#ffffff";
	ctx.beginPath();
	ctx.arc(238, 225, 12, 0, Math.PI * 2);
	ctx.arc(274, 225, 12, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#000000";
	ctx.beginPath();
	ctx.arc(238, 225, 6, 0, Math.PI * 2);
	ctx.arc(274, 225, 6, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#292524";
	ctx.fillRect(200, 290, 112, 160);
	ctx.fillStyle = "#78716c";
	ctx.fillRect(220, 290, 20, 160);
	ctx.fillRect(272, 290, 20, 160);
	ctx.save();
	ctx.translate(256, 460);
	ctx.rotate(-.18);
	ctx.strokeStyle = "#b91c1c";
	ctx.lineWidth = 4;
	ctx.strokeRect(-140, -22, 280, 44);
	ctx.fillStyle = "#b91c1c";
	ctx.font = "bold 22px monospace";
	ctx.fillText("CURSED • DO NOT TOUCH", 0, 7);
	ctx.restore();
	ctx.font = "12px monospace";
	ctx.fillStyle = "#573318";
	ctx.fillText("PROPERTY OF BABA CHAMTARIK • OWNER DECEASED", 256, 560);
	ctx.fillText("TATYA VINCHOO SPIRIT BOUND TO DOLL VESSEL", 256, 585);
	return createTextureFromCanvas(canvas);
}
function createTatyaShrineTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	const bg = ctx.createRadialGradient(256, 300, 20, 256, 320, 360);
	bg.addColorStop(0, "#781515");
	bg.addColorStop(.6, "#3c0a0a");
	bg.addColorStop(1, "#180404");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, 512, 640);
	ctx.strokeStyle = "#f59e0b";
	ctx.lineWidth = 14;
	ctx.strokeRect(8, 8, 496, 624);
	ctx.fillStyle = "#92400e";
	ctx.beginPath();
	ctx.arc(256, 120, 140, Math.PI, 0);
	ctx.fill();
	ctx.strokeStyle = "#f59e0b";
	ctx.lineWidth = 6;
	ctx.stroke();
	for (let m = 0; m < 26; m++) {
		const ma = m / 26 * Math.PI * 2;
		const mx = 256 + Math.cos(ma) * 170;
		const my = 270 + Math.sin(ma) * 190;
		ctx.fillStyle = m % 2 === 0 ? "#f97316" : "#eab308";
		ctx.beginPath();
		ctx.arc(mx, my, 14, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#c2410c";
		ctx.beginPath();
		ctx.arc(mx, my, 7, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.fillStyle = "#fde68a";
	ctx.beginPath();
	ctx.arc(256, 270, 75, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#171717";
	for (let i = 0; i < 30; i++) {
		const a = i / 30 * Math.PI;
		ctx.fillRect(256 + Math.cos(a + Math.PI) * 70, 250 + Math.sin(a + Math.PI) * 65, 8, 30);
	}
	ctx.fillStyle = "#dc2626";
	ctx.fillRect(251, 215, 10, 28);
	ctx.fillStyle = "#facc15";
	ctx.beginPath();
	ctx.arc(256, 235, 4, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#ffffff";
	ctx.beginPath();
	ctx.arc(232, 265, 15, 0, Math.PI * 2);
	ctx.arc(280, 265, 15, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#dc2626";
	ctx.beginPath();
	ctx.arc(232, 265, 8, 0, Math.PI * 2);
	ctx.arc(280, 265, 8, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "#991b1b";
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(256, 300, 32, .2, Math.PI - .2);
	ctx.stroke();
	ctx.fillStyle = "#b45309";
	ctx.fillRect(195, 345, 122, 150);
	ctx.fillStyle = "#78350f";
	for (let r = 0; r < 14; r++) {
		const ra = r / 14 * Math.PI;
		ctx.beginPath();
		ctx.arc(256 + Math.cos(ra) * 45, 345 + Math.sin(ra) * 20, 6, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.font = "bold 20px Rozha One, serif";
	ctx.textAlign = "center";
	ctx.fillStyle = "#fbbf24";
	ctx.fillText("तात्या विंचू • भोंदू तांत्रिकाचा अवतार", 256, 560);
	ctx.font = "16px monospace";
	ctx.fillStyle = "#f87171";
	ctx.fillText("OM PHAT SWAHA", 256, 590);
	return createTextureFromCanvas(canvas);
}
function createBathroomTilesTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	const tileSize = 64;
	for (let y = 0; y < 512; y += tileSize) for (let x = 0; x < 512; x += tileSize) {
		ctx.fillStyle = (x / tileSize + y / tileSize) % 2 === 0 ? "#134e4a" : "#ccfbf1";
		ctx.fillRect(x, y, tileSize, tileSize);
		ctx.strokeStyle = "#042f2e";
		ctx.lineWidth = 3;
		ctx.strokeRect(x, y, tileSize, tileSize);
		if (Math.random() > .4) {
			ctx.fillStyle = "rgba(67, 56, 202, 0.12)";
			ctx.beginPath();
			ctx.arc(x + Math.random() * tileSize, y + Math.random() * tileSize, Math.random() * 18 + 4, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	ctx.strokeStyle = "rgba(4, 47, 46, 0.6)";
	ctx.lineWidth = 1.5;
	for (let c = 0; c < 6; c++) {
		const cx = Math.random() * 512;
		const cy = Math.random() * 512;
		ctx.beginPath();
		ctx.moveTo(cx, cy);
		ctx.lineTo(cx + (Math.random() - .5) * 60, cy + (Math.random() - .5) * 60);
		ctx.lineTo(cx + (Math.random() - .5) * 110, cy + (Math.random() - .5) * 110);
		ctx.stroke();
	}
	return createTextureFromCanvas(canvas, 3, 3);
}
function createMirrorReflectionTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 320);
	grad.addColorStop(0, "#cbd5e1");
	grad.addColorStop(.65, "#64748b");
	grad.addColorStop(1, "#0f172a");
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, 512, 512);
	ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
	ctx.beginPath();
	ctx.ellipse(256, 230, 70, 95, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(220, 38, 38, 0.25)";
	ctx.beginPath();
	ctx.arc(235, 220, 6, 0, Math.PI * 2);
	ctx.arc(277, 220, 6, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "rgba(15, 23, 42, 0.7)";
	ctx.lineWidth = 2;
	const crackOriginX = 340;
	const crackOriginY = 180;
	for (let a = 0; a < 8; a++) {
		const ang = a / 8 * Math.PI * 2 + (Math.random() - .5) * .4;
		ctx.beginPath();
		ctx.moveTo(crackOriginX, crackOriginY);
		let rx = crackOriginX;
		let ry = crackOriginY;
		for (let seg = 0; seg < 4; seg++) {
			rx += Math.cos(ang) * 45 + (Math.random() - .5) * 20;
			ry += Math.sin(ang) * 45 + (Math.random() - .5) * 20;
			ctx.lineTo(rx, ry);
		}
		ctx.stroke();
	}
	return createTextureFromCanvas(canvas);
}
function createClockFaceTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#fef3c7";
	ctx.fillRect(0, 0, 512, 512);
	ctx.strokeStyle = "#b45309";
	ctx.lineWidth = 8;
	ctx.beginPath();
	ctx.arc(256, 256, 230, 0, Math.PI * 2);
	ctx.stroke();
	ctx.strokeStyle = "#78350f";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.arc(256, 256, 218, 0, Math.PI * 2);
	ctx.arc(256, 256, 170, 0, Math.PI * 2);
	ctx.stroke();
	const numerals = [
		"XII",
		"I",
		"II",
		"III",
		"IV",
		"V",
		"VI",
		"VII",
		"VIII",
		"IX",
		"X",
		"XI"
	];
	ctx.fillStyle = "#1c1917";
	ctx.font = "bold 36px serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	for (let i = 0; i < 12; i++) {
		const ang = i / 12 * Math.PI * 2 - Math.PI / 2;
		const nx = 256 + Math.cos(ang) * 194;
		const ny = 256 + Math.sin(ang) * 194;
		ctx.fillText(numerals[i], nx, ny);
	}
	ctx.strokeStyle = "#0c0a09";
	ctx.lineWidth = 6;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(256, 256);
	ctx.lineTo(370, 256);
	ctx.stroke();
	ctx.lineWidth = 4;
	ctx.beginPath();
	ctx.moveTo(256, 256);
	ctx.lineTo(256, 95);
	ctx.stroke();
	ctx.fillStyle = "#f59e0b";
	ctx.beginPath();
	ctx.arc(256, 256, 14, 0, Math.PI * 2);
	ctx.fill();
	return createTextureFromCanvas(canvas);
}
function createVelvetCurtainTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#450a0a";
	ctx.fillRect(0, 0, 512, 512);
	for (let x = 0; x < 512; x += 40) {
		const foldGrad = ctx.createLinearGradient(x, 0, x + 40, 0);
		foldGrad.addColorStop(0, "rgba(0, 0, 0, 0.45)");
		foldGrad.addColorStop(.5, "rgba(185, 28, 28, 0.35)");
		foldGrad.addColorStop(1, "rgba(0, 0, 0, 0.55)");
		ctx.fillStyle = foldGrad;
		ctx.fillRect(x, 0, 40, 512);
	}
	ctx.strokeStyle = "#d97706";
	ctx.lineWidth = 4;
	for (let y = 30; y < 512; y += 90) {
		ctx.beginPath();
		ctx.ellipse(256, y, 60, 24, 0, 0, Math.PI * 2);
		ctx.stroke();
	}
	return createTextureFromCanvas(canvas, 1, 2);
}
function createIndianGasStoveTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	const steelGrad = ctx.createLinearGradient(0, 0, 512, 512);
	steelGrad.addColorStop(0, "#94a3b8");
	steelGrad.addColorStop(.5, "#cbd5e1");
	steelGrad.addColorStop(1, "#64748b");
	ctx.fillStyle = steelGrad;
	ctx.fillRect(0, 0, 512, 512);
	const drawBurner = (bx, by) => {
		ctx.fillStyle = "#1e293b";
		ctx.beginPath();
		ctx.arc(bx, by, 90, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#b45309";
		ctx.beginPath();
		ctx.arc(bx, by, 38, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#0f172a";
		ctx.lineWidth = 8;
		for (let p = 0; p < 4; p++) {
			const ang = p / 4 * Math.PI * 2;
			ctx.beginPath();
			ctx.moveTo(bx + Math.cos(ang) * 35, by + Math.sin(ang) * 35);
			ctx.lineTo(bx + Math.cos(ang) * 105, by + Math.sin(ang) * 105);
			ctx.stroke();
		}
	};
	drawBurner(140, 256);
	drawBurner(372, 256);
	ctx.fillStyle = "#dc2626";
	ctx.font = "bold 22px sans-serif";
	ctx.textAlign = "center";
	ctx.fillText("KALAPUR FLAME • 2-BURNER", 256, 470);
	return createTextureFromCanvas(canvas);
}
function createLpgCylinderTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#b91c1c";
	ctx.fillRect(0, 0, 512, 512);
	ctx.fillStyle = "#7f1d1d";
	ctx.fillRect(250, 0, 12, 512);
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 36px monospace";
	ctx.textAlign = "center";
	ctx.fillText("14.2 KG", 256, 180);
	ctx.font = "bold 26px sans-serif";
	ctx.fillText("LPG DANGER", 256, 240);
	ctx.font = "bold 20px monospace";
	ctx.fillText("DOMESTIC TARE: 15.8", 256, 310);
	ctx.font = "16px monospace";
	ctx.fillText("CHECK SEAL ON DELIVERY", 256, 360);
	return createTextureFromCanvas(canvas);
}
function createIndianFamilyPhotoTexture(variant = 0) {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	const sepiaBg = ctx.createRadialGradient(256, 300, 40, 256, 320, 360);
	sepiaBg.addColorStop(0, "#583c27");
	sepiaBg.addColorStop(.7, "#2f1e14");
	sepiaBg.addColorStop(1, "#0e0805");
	ctx.fillStyle = sepiaBg;
	ctx.fillRect(0, 0, 512, 640);
	ctx.strokeStyle = "#78350f";
	ctx.lineWidth = 14;
	ctx.strokeRect(10, 10, 492, 620);
	if (variant === 0) {
		ctx.fillStyle = "#ca8a04";
		ctx.beginPath();
		ctx.ellipse(200, 190, 45, 30, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#d4b996";
		ctx.beginPath();
		ctx.ellipse(200, 240, 35, 42, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#1c1917";
		ctx.lineWidth = 6;
		ctx.beginPath();
		ctx.moveTo(180, 255);
		ctx.quadraticCurveTo(200, 265, 220, 255);
		ctx.stroke();
		ctx.fillStyle = "#991b1b";
		ctx.beginPath();
		ctx.ellipse(320, 230, 40, 45, -.2, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#d4b996";
		ctx.beginPath();
		ctx.ellipse(320, 245, 32, 38, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#facc15";
		ctx.lineWidth = 2.5;
		ctx.beginPath();
		ctx.arc(310, 255, 6, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = "#d4b996";
		ctx.beginPath();
		ctx.ellipse(256, 360, 25, 30, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#3b82f6";
		ctx.fillRect(235, 395, 42, 100);
		ctx.fillStyle = "#fed7aa";
		ctx.font = "16px serif";
		ctx.textAlign = "center";
		ctx.fillText("LOKHANDE ZAMINDAR KULA • 1924", 256, 595);
	} else if (variant === 1) {
		ctx.fillStyle = "#d97706";
		ctx.fillRect(170, 160, 60, 40);
		ctx.fillStyle = "#e2c5a0";
		ctx.beginPath();
		ctx.arc(200, 230, 38, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#b91c1c";
		ctx.beginPath();
		ctx.ellipse(310, 215, 48, 55, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#e2c5a0";
		ctx.beginPath();
		ctx.arc(310, 240, 35, 0, Math.PI * 2);
		ctx.fill();
		for (let g = 0; g < 18; g++) {
			const gx = 180 + g * 8;
			const gy = 280 + Math.sin(g * .4) * 30;
			ctx.fillStyle = g % 2 === 0 ? "#f97316" : "#ffffff";
			ctx.beginPath();
			ctx.arc(gx, gy, 8, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = "#fed7aa";
		ctx.font = "16px serif";
		ctx.textAlign = "center";
		ctx.fillText("SHUBHA VIVAH • KALAPUR 1921", 256, 595);
	} else {
		ctx.fillStyle = "#d4b996";
		ctx.beginPath();
		ctx.ellipse(256, 260, 55, 70, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#0f0a07";
		ctx.beginPath();
		ctx.arc(235, 250, 10, 0, Math.PI * 2);
		ctx.arc(277, 250, 10, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#dc2626";
		ctx.beginPath();
		ctx.arc(235, 250, 3, 0, Math.PI * 2);
		ctx.arc(277, 250, 3, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#fed7aa";
		ctx.font = "16px serif";
		ctx.textAlign = "center";
		ctx.fillText("PURVAJA SMRUTI • KALAPUR", 256, 595);
	}
	return createTextureFromCanvas(canvas);
}
function createStrangeCreationLogoTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 640;
	canvas.height = 360;
	const ctx = canvas.getContext("2d");
	const brassGrad = ctx.createLinearGradient(0, 0, 640, 360);
	brassGrad.addColorStop(0, "#78350f");
	brassGrad.addColorStop(.25, "#d97706");
	brassGrad.addColorStop(.5, "#fef08a");
	brassGrad.addColorStop(.75, "#b45309");
	brassGrad.addColorStop(1, "#451a03");
	ctx.fillStyle = brassGrad;
	ctx.fillRect(0, 0, 640, 360);
	ctx.strokeStyle = "#451a03";
	ctx.lineWidth = 10;
	ctx.strokeRect(10, 10, 620, 340);
	ctx.strokeStyle = "#fef08a";
	ctx.lineWidth = 3;
	ctx.strokeRect(20, 20, 600, 320);
	ctx.fillStyle = "#1c1917";
	ctx.font = "bold 34px Cinzel, serif";
	ctx.textAlign = "center";
	ctx.fillText("THE CURSE OF KALAPUR", 320, 80);
	ctx.fillStyle = "#991b1b";
	ctx.font = "bold 28px sans-serif";
	ctx.fillText("STRANGE CREATION", 320, 135);
	ctx.fillStyle = "#292524";
	ctx.font = "bold 20px serif";
	ctx.fillText("DIRECTED & DEVELOPED BY", 320, 185);
	ctx.fillStyle = "#451a03";
	ctx.font = "bold 26px serif";
	ctx.fillText("SOHAM DNYANESHWAR LOKHANDE", 320, 230);
	ctx.fillStyle = "#dc2626";
	ctx.font = "bold 22px monospace";
	ctx.fillText("YOUTUBE: MR STRANGE 1229", 320, 280);
	ctx.fillStyle = "#57534e";
	ctx.font = "italic 15px serif";
	ctx.fillText("AN AUTHENTIC INDIAN HORROR ADVENTURE", 320, 320);
	return createTextureFromCanvas(canvas);
}
function createGothicWallTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#2d313d";
	ctx.fillRect(0, 0, 512, 512);
	for (let y = 0; y < 400; y += 32) {
		const shade = Math.floor((Math.random() - .5) * 14);
		ctx.fillStyle = `rgb(${44 + shade},${48 + shade},${60 + shade})`;
		ctx.fillRect(0, y, 512, 31);
		ctx.fillStyle = "rgba(10, 12, 18, 0.45)";
		ctx.fillRect(0, y + 31, 512, 1);
	}
	const drawBrickPatch = (bx, by, bw, bh) => {
		ctx.fillStyle = "#471519";
		ctx.fillRect(bx, by, bw, bh);
		ctx.fillStyle = "#24090b";
		for (let r = by; r < by + bh; r += 16) {
			ctx.fillRect(bx, r, bw, 2);
			for (let c = bx + (r % 32 === 0 ? 0 : 16); c < bx + bw; c += 32) ctx.fillRect(c, r, 2, 16);
		}
		ctx.strokeStyle = "#64748b";
		ctx.lineWidth = 2;
		ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
	};
	drawBrickPatch(55, 200, 96, 68);
	drawBrickPatch(330, 130, 112, 82);
	for (let s = 0; s < 14; s++) {
		const sx = Math.random() * 512;
		const len = 80 + Math.random() * 240;
		const g = ctx.createLinearGradient(sx, 0, sx, len);
		g.addColorStop(0, "rgba(8, 12, 20, 0.72)");
		g.addColorStop(1, "rgba(8, 12, 20, 0)");
		ctx.fillStyle = g;
		ctx.fillRect(sx, 0, 8 + Math.random() * 14, len);
	}
	ctx.fillStyle = "#380e14";
	ctx.fillRect(0, 412, 512, 100);
	ctx.fillStyle = "#631d25";
	ctx.fillRect(0, 408, 512, 8);
	ctx.strokeStyle = "#1f070a";
	ctx.lineWidth = 4;
	for (let px = 16; px < 512; px += 96) ctx.strokeRect(px, 428, 72, 66);
	return createTextureFromCanvas(canvas, 2, 2);
}
function createCheckeredMarbleTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	const tile = 64;
	for (let y = 0; y < 512; y += tile) for (let x = 0; x < 512; x += tile) {
		const alt = (x / tile + y / tile) % 2 === 0;
		ctx.fillStyle = alt ? "#1a1d24" : "#c7bfa8";
		ctx.fillRect(x, y, tile, tile);
		ctx.strokeStyle = alt ? "rgba(148, 163, 184, 0.14)" : "rgba(60, 50, 40, 0.18)";
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.moveTo(x + 6, y + Math.random() * tile);
		ctx.bezierCurveTo(x + 22, y + 12, x + 40, y + 48, x + tile - 4, y + Math.random() * tile);
		ctx.stroke();
		ctx.strokeStyle = "#090a0d";
		ctx.lineWidth = 2;
		ctx.strokeRect(x, y, tile, tile);
	}
	for (let d = 0; d < 18; d++) {
		ctx.fillStyle = "rgba(10, 8, 6, 0.28)";
		ctx.beginPath();
		ctx.arc(Math.random() * 512, Math.random() * 512, 10 + Math.random() * 24, 0, Math.PI * 2);
		ctx.fill();
	}
	return createTextureFromCanvas(canvas, 3, 3);
}
function createCatacombBrickTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#0d1417";
	ctx.fillRect(0, 0, 512, 512);
	const rowH = 48;
	const colW = 96;
	for (let y = 0; y < 512; y += rowH) {
		const offset = y / rowH % 2 * (colW / 2);
		for (let x = -96; x < 512; x += colW) {
			const bx = x + offset;
			const g = Math.floor(28 + Math.random() * 18);
			ctx.fillStyle = `rgb(${g - 4},${g + 5},${g + 8})`;
			ctx.fillRect(bx + 3, y + 3, 90, 42);
			if (Math.random() > .55) {
				ctx.fillStyle = "rgba(16, 120, 90, 0.25)";
				ctx.fillRect(bx + 2, y + rowH - 10, 84, 8);
			}
		}
	}
	ctx.strokeStyle = "rgba(220, 38, 38, 0.55)";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.arc(256, 256, 62, 0, Math.PI * 2);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(256, 180);
	ctx.lineTo(256, 332);
	ctx.moveTo(190, 256);
	ctx.lineTo(322, 256);
	ctx.stroke();
	return createTextureFromCanvas(canvas, 3, 2);
}
function createGarageMetalTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#2b3036";
	ctx.fillRect(0, 0, 512, 512);
	for (let x = 0; x < 512; x += 32) {
		const grad = ctx.createLinearGradient(x, 0, x + 32, 0);
		grad.addColorStop(0, "#181c20");
		grad.addColorStop(.5, "#414952");
		grad.addColorStop(1, "#181c20");
		ctx.fillStyle = grad;
		ctx.fillRect(x, 0, 32, 512);
	}
	for (let r = 0; r < 16; r++) {
		ctx.fillStyle = "rgba(124, 45, 18, 0.42)";
		ctx.beginPath();
		ctx.arc(Math.random() * 512, Math.random() * 512, 18 + Math.random() * 40, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.fillStyle = "#eab308";
	ctx.fillRect(0, 444, 512, 40);
	ctx.fillStyle = "#18181b";
	for (let hx = -40; hx < 560; hx += 48) {
		ctx.beginPath();
		ctx.moveTo(hx, 444);
		ctx.lineTo(hx + 24, 444);
		ctx.lineTo(hx + 48, 484);
		ctx.lineTo(hx + 24, 484);
		ctx.closePath();
		ctx.fill();
	}
	return createTextureFromCanvas(canvas, 2, 1);
}
function createTantricMandalaTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	ctx.clearRect(0, 0, 512, 512);
	const cx = 256;
	const cy = 256;
	ctx.strokeStyle = "#ef4444";
	ctx.shadowColor = "#dc2626";
	ctx.shadowBlur = 14;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(cx, cy, 220, 0, Math.PI * 2);
	ctx.stroke();
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.arc(cx, cy, 175, 0, Math.PI * 2);
	ctx.stroke();
	ctx.strokeStyle = "#f59e0b";
	ctx.lineWidth = 4;
	for (const offset of [0, Math.PI]) {
		ctx.beginPath();
		for (let i = 0; i <= 3; i++) {
			const a = offset + i * Math.PI * 2 / 3;
			const x = cx + Math.cos(a) * 168;
			const y = cy + Math.sin(a) * 168;
			if (i === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.stroke();
	}
	ctx.shadowBlur = 0;
	ctx.fillStyle = "#fca5a5";
	ctx.font = "bold 26px serif";
	ctx.textAlign = "center";
	ctx.fillText("ॐ फट् स्वाहा", cx, 264);
	return createTextureFromCanvas(canvas);
}
function createBreakerPanelTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 384;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#334155";
	ctx.fillRect(0, 0, 256, 384);
	ctx.strokeStyle = "#0f172a";
	ctx.lineWidth = 10;
	ctx.strokeRect(6, 6, 244, 372);
	ctx.fillStyle = "#facc15";
	ctx.fillRect(48, 36, 160, 44);
	ctx.fillStyle = "#09090b";
	ctx.font = "bold 18px monospace";
	ctx.textAlign = "center";
	ctx.fillText("MAIN POWER", 128, 64);
	ctx.fillStyle = "#0f172a";
	ctx.fillRect(42, 110, 172, 210);
	for (let row = 0; row < 4; row++) {
		ctx.fillStyle = "#475569";
		ctx.fillRect(58, 128 + row * 46, 56, 28);
		ctx.fillRect(142, 128 + row * 46, 56, 28);
		ctx.fillStyle = row === 0 ? "#ef4444" : "#22c55e";
		ctx.fillRect(122, 136 + row * 46, 12, 12);
	}
	return createTextureFromCanvas(canvas);
}
function createHauntedPaintingTexture(variant = 0) {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 384;
	const ctx = canvas.getContext("2d");
	const v = (variant % 6 + 6) % 6;
	const bg = ctx.createRadialGradient(256, 175, 20, 256, 192, 300);
	if (v === 0) {
		bg.addColorStop(0, "#1e3a5f");
		bg.addColorStop(.65, "#0b1628");
		bg.addColorStop(1, "#04070e");
	} else if (v === 1) {
		bg.addColorStop(0, "#4a1219");
		bg.addColorStop(.65, "#1e070b");
		bg.addColorStop(1, "#080203");
	} else if (v === 2) {
		bg.addColorStop(0, "#0f3d3e");
		bg.addColorStop(.65, "#061a1d");
		bg.addColorStop(1, "#02090b");
	} else if (v === 3) {
		bg.addColorStop(0, "#363b45");
		bg.addColorStop(.65, "#15181e");
		bg.addColorStop(1, "#06070a");
	} else if (v === 4) {
		bg.addColorStop(0, "#5c1414");
		bg.addColorStop(.55, "#1c0910");
		bg.addColorStop(1, "#070306");
	} else {
		bg.addColorStop(0, "#1f2937");
		bg.addColorStop(.6, "#0d1117");
		bg.addColorStop(1, "#030508");
	}
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, 512, 384);
	if (v === 0) {
		ctx.fillStyle = "#dbeafe";
		ctx.beginPath();
		ctx.arc(370, 92, 36, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#070b12";
		ctx.fillRect(90, 175, 330, 155);
		ctx.beginPath();
		ctx.arc(165, 175, 42, Math.PI, 0);
		ctx.arc(256, 155, 55, Math.PI, 0);
		ctx.arc(348, 175, 42, Math.PI, 0);
		ctx.fill();
		ctx.fillStyle = "#dc2626";
		ctx.fillRect(247, 170, 18, 28);
		ctx.fillStyle = "#f59e0b";
		ctx.fillRect(156, 235, 12, 20);
		ctx.fillRect(342, 235, 12, 20);
	} else if (v === 1) {
		ctx.fillStyle = "#7f1d1d";
		ctx.beginPath();
		ctx.moveTo(155, 360);
		ctx.lineTo(205, 185);
		ctx.lineTo(307, 185);
		ctx.lineTo(357, 360);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = "#e7d5c2";
		ctx.beginPath();
		ctx.ellipse(256, 138, 42, 52, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#0f0a09";
		ctx.beginPath();
		ctx.arc(256, 124, 48, Math.PI, 0);
		ctx.fill();
		ctx.fillStyle = "#991b1b";
		ctx.fillRect(252, 114, 8, 8);
		ctx.fillStyle = "#09090b";
		ctx.beginPath();
		ctx.arc(240, 134, 6, 0, Math.PI * 2);
		ctx.arc(272, 134, 6, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#dc2626";
		ctx.fillRect(239, 141, 3, 22);
		ctx.fillRect(271, 141, 3, 22);
	} else if (v === 2) {
		ctx.fillStyle = "#020608";
		ctx.fillRect(0, 235, 512, 149);
		ctx.strokeStyle = "rgba(45, 212, 191, 0.35)";
		ctx.lineWidth = 2;
		for (let ry = 250; ry < 370; ry += 18) {
			ctx.beginPath();
			ctx.moveTo(40 + ry % 25, ry);
			ctx.lineTo(460 - ry % 35, ry);
			ctx.stroke();
		}
		ctx.fillStyle = "#26170d";
		ctx.beginPath();
		ctx.moveTo(150, 232);
		ctx.lineTo(350, 232);
		ctx.lineTo(318, 266);
		ctx.lineTo(182, 266);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = "#fef08a";
		ctx.beginPath();
		ctx.arc(170, 214, 8, 0, Math.PI * 2);
		ctx.fill();
	} else if (v === 3) {
		ctx.fillStyle = "#b91c1c";
		ctx.fillRect(156, 128, 200, 148);
		ctx.fillStyle = "#fef3c7";
		ctx.fillRect(156, 204, 200, 10);
		ctx.fillStyle = "#1e293b";
		ctx.fillRect(170, 146, 172, 50);
		ctx.fillStyle = "#facc15";
		ctx.fillRect(202, 132, 108, 12);
		ctx.fillStyle = "#0a0a0c";
		ctx.fillRect(166, 272, 28, 24);
		ctx.fillRect(318, 272, 28, 24);
		ctx.fillStyle = "rgba(254, 240, 138, 0.25)";
		ctx.beginPath();
		ctx.moveTo(180, 238);
		ctx.lineTo(75, 355);
		ctx.lineTo(235, 355);
		ctx.closePath();
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(332, 238);
		ctx.lineTo(275, 355);
		ctx.lineTo(437, 355);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = "#fef08a";
		ctx.beginPath();
		ctx.arc(182, 242, 9, 0, Math.PI * 2);
		ctx.arc(330, 242, 9, 0, Math.PI * 2);
		ctx.fill();
	} else if (v === 4) {
		ctx.fillStyle = "#dc2626";
		ctx.beginPath();
		ctx.arc(256, 132, 56, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#090306";
		ctx.beginPath();
		ctx.arc(256, 132, 48, 0, Math.PI * 2);
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(190, 355);
		ctx.lineTo(256, 185);
		ctx.lineTo(322, 355);
		ctx.closePath();
		ctx.fill();
	} else {
		ctx.fillStyle = "#090a0d";
		ctx.fillRect(236, 160, 40, 195);
		ctx.beginPath();
		ctx.arc(256, 138, 108, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#d97706";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(325, 160);
		ctx.lineTo(325, 225);
		ctx.stroke();
		ctx.fillStyle = "#fbbf24";
		ctx.beginPath();
		ctx.arc(325, 233, 9, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#ef4444";
		ctx.fillRect(202, 286, 4, 3);
		ctx.fillRect(216, 286, 4, 3);
	}
	ctx.strokeStyle = "rgba(0,0,0,0.32)";
	ctx.lineWidth = 1.2;
	for (let c = 0; c < 7; c++) {
		ctx.beginPath();
		ctx.moveTo(Math.random() * 512, Math.random() * 384);
		ctx.lineTo(Math.random() * 512, Math.random() * 384);
		ctx.stroke();
	}
	ctx.strokeStyle = "#b48332";
	ctx.lineWidth = 10;
	ctx.strokeRect(5, 5, 502, 374);
	ctx.strokeStyle = "#472c0c";
	ctx.lineWidth = 3;
	ctx.strokeRect(14, 14, 484, 356);
	return createTextureFromCanvas(canvas);
}
function createBasementSignTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 160;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#181411";
	ctx.fillRect(0, 0, 512, 160);
	ctx.strokeStyle = "#b45309";
	ctx.lineWidth = 8;
	ctx.strokeRect(6, 6, 500, 148);
	ctx.strokeStyle = "#14b8a6";
	ctx.lineWidth = 2;
	ctx.strokeRect(16, 16, 480, 128);
	ctx.fillStyle = "#fde68a";
	ctx.font = "bold 34px Cinzel, serif";
	ctx.textAlign = "center";
	ctx.fillText("BASEMENT CRYPT", 256, 76);
	ctx.fillStyle = "#5eead4";
	ctx.font = "bold 20px monospace";
	ctx.fillText("▼ UNDERGROUND RIVER BOAT ▼", 256, 118);
	return createTextureFromCanvas(canvas);
}
function createFloorSignTexture(title, subtitle, accentHex = "#fbbf24") {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 160;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#14110f";
	ctx.fillRect(0, 0, 512, 160);
	ctx.strokeStyle = "#92400e";
	ctx.lineWidth = 8;
	ctx.strokeRect(6, 6, 500, 148);
	ctx.strokeStyle = accentHex;
	ctx.lineWidth = 2;
	ctx.strokeRect(16, 16, 480, 128);
	ctx.fillStyle = "#fef3c7";
	ctx.font = "bold 31px Cinzel, serif";
	ctx.textAlign = "center";
	ctx.fillText(title, 256, 74);
	ctx.fillStyle = accentHex;
	ctx.font = "bold 19px monospace";
	ctx.fillText(subtitle, 256, 116);
	return createTextureFromCanvas(canvas);
}
function createCobwebTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	ctx.clearRect(0, 0, 256, 256);
	ctx.strokeStyle = "rgba(226, 232, 240, 0.42)";
	ctx.lineWidth = 1.6;
	const cx = 16;
	const cy = 16;
	const rays = 8;
	for (let i = 0; i <= rays; i++) {
		const angle = i / rays * (Math.PI / 2);
		ctx.beginPath();
		ctx.moveTo(cx, cy);
		ctx.lineTo(cx + Math.cos(angle) * 235, cy + Math.sin(angle) * 235);
		ctx.stroke();
	}
	for (let r = 36; r <= 220; r += 34) {
		ctx.beginPath();
		for (let i = 0; i <= rays; i++) {
			const angle = i / rays * (Math.PI / 2);
			const px = cx + Math.cos(angle) * r;
			const py = cy + Math.sin(angle) * r;
			if (i === 0) ctx.moveTo(px, py);
			else ctx.quadraticCurveTo(cx + Math.cos(angle - .1) * (r - 12), cy + Math.sin(angle - .1) * (r - 12), px, py);
		}
		ctx.stroke();
	}
	const tex = new CanvasTexture(canvas);
	tex.colorSpace = SRGBColorSpace;
	tex.needsUpdate = true;
	return tex;
}
function createContactShadowTexture$1() {
	const canvas = document.createElement("canvas");
	canvas.width = 128;
	canvas.height = 128;
	const ctx = canvas.getContext("2d");
	const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
	grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
	grad.addColorStop(.55, "rgba(0, 0, 0, 0.35)");
	grad.addColorStop(1, "rgba(0, 0, 0, 0.0)");
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, 128, 128);
	const tex = new CanvasTexture(canvas);
	tex.needsUpdate = true;
	return tex;
}
function createMumbaiBusDestinationTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 128;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#090a0f";
	ctx.fillRect(0, 0, 512, 128);
	ctx.strokeStyle = "#facc15";
	ctx.lineWidth = 4;
	ctx.strokeRect(6, 6, 500, 116);
	ctx.fillStyle = "#b91c1c";
	ctx.fillRect(14, 14, 108, 100);
	ctx.font = "bold 54px sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = "#fef08a";
	ctx.fillText("108", 68, 66);
	ctx.fillStyle = "#fde047";
	ctx.font = "bold 34px sans-serif";
	ctx.fillText("MUMBAI  BEST", 316, 46);
	ctx.fillStyle = "#f8fafc";
	ctx.font = "bold 24px monospace";
	ctx.fillText("KALAPUR  →  CSMT", 316, 88);
	return createTextureFromCanvas(canvas);
}
function createMumbaiBusSideLiveryTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 128;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#c81e1e";
	ctx.fillRect(0, 0, 512, 128);
	ctx.fillStyle = "#fef3c7";
	ctx.fillRect(0, 8, 512, 14);
	ctx.fillRect(0, 106, 512, 14);
	ctx.font = "bold 44px sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = "#fef08a";
	ctx.fillText("B.E.S.T  MUMBAI", 256, 64);
	return createTextureFromCanvas(canvas);
}
function createMumbaiBusPlateTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 64;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#facc15";
	ctx.fillRect(0, 0, 256, 64);
	ctx.strokeStyle = "#111827";
	ctx.lineWidth = 4;
	ctx.strokeRect(3, 3, 250, 58);
	ctx.fillStyle = "#111827";
	ctx.font = "bold 28px monospace";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText("MH-01 BP-108", 128, 34);
	return createTextureFromCanvas(canvas);
}
// src/game/houseGeometry.ts
function getFloorColliders(buckets, y, fallback) {
	if (!buckets) return fallback;
	if (y < -.6) return buckets.crypt;
	if (y < 3.4) return buckets.ground;
	if (y < 7.6) return buckets.upper;
	return buckets.attic;
}
/**
* Multi-Level Floor Height Calculator (4 Vertical Levels: -3.0 Crypt, 0.0 Ground, +4.5 Upper 2F, +8.8 Attic 3F)
* feetY is always the entity's foot elevation so jumping never clips between floors.
*/
function getMansionFloorHeight(x, z, feetY) {
	if (Math.abs(x) <= 2.15 && z >= -1.8 && z <= 7.8 && feetY >= -.8 && feetY <= 4.9) {
		const progress = (7.5 - z) / 9;
		return Math.max(0, Math.min(4.5, progress * 4.5));
	}
	if (x >= -7.45 && x <= -4.55 && z >= .4 && z <= 7.25 && feetY >= 3.6 && feetY <= 9.2) {
		const progress = (7 - z) / 6.4;
		return 4.5 + Math.max(0, Math.min(1, progress)) * 4.3;
	}
	if (x >= -19.5 && x <= -15 && z >= -7.4 && z <= .2 && feetY < 2.2) {
		const progress = (0 - z) / 7;
		return -Math.max(0, Math.min(1, progress)) * 3;
	}
	if (feetY < -.45 && (x >= -21.5 && x <= -4.5 && z >= -21.5 && z <= -6.8 || x >= -5.2 && x <= 5.5 && z >= -16.5 && z <= -6.8)) return -3;
	if (feetY >= 7.1 && x >= -12.6 && x <= 12.6 && z >= -12.6 && z <= 8.4) return 8.8;
	if (feetY >= 2.8) {
		if (Math.abs(x) <= 4.2 && z >= -8.5 && z <= 8.5) return 4.5;
		if (x >= 3 && x <= 20.5 && z >= -8 && z <= 8) return 4.5;
		if (x >= -20.5 && x <= -3 && z >= -8 && z <= 8) return 4.5;
		if (Math.abs(x) <= 8.5 && z >= -20.5 && z <= -7.5) return 4.5;
		if (x >= 7.5 && x <= 20.5 && z >= -20.5 && z <= -7.5) return 4.5;
		if (x >= -16.5 && x <= -7.5 && z >= -16.5 && z <= -7.5) return 4.5;
	}
	return 0;
}
function buildKalapurHouse() {
	const root = new Group();
	root.name = "KalapurHouse";
	const colliders = [];
	const interactives = [];
	const flickerLights = [];
	const pendulums = [];
	const waterStreams = [];
	const carHeadlights = [];
	const carHeadlightBulbs = [];
	const glintRings = [];
	const woodFloorTex = createWoodFloorTexture();
	const gothicWallTex = createGothicWallTexture();
	const marbleFloorTex = createCheckeredMarbleTexture();
	const catacombBrickTex = createCatacombBrickTexture();
	const garageMetalTex = createGarageMetalTexture();
	const mandalaTex = createTantricMandalaTexture();
	const breakerTex = createBreakerPanelTexture();
	const stoneTileTex = createStoneTileTexture();
	const doorTex = createDoorTexture();
	const emptyMountTex = createEmptyFrameMountTexture();
	const portraitTex = createKalapurPortraitTexture();
	const bathroomTileTex = createBathroomTilesTexture();
	const mirrorTex = createMirrorReflectionTexture();
	const clockFaceTex = createClockFaceTexture();
	const curtainTex = createVelvetCurtainTexture();
	const gasStoveTex = createIndianGasStoveTexture();
	const lpgCylinderTex = createLpgCylinderTexture();
	const strangeLogoTex = createStrangeCreationLogoTexture();
	const ceilingTex = createCeilingPlanksTexture();
	const roofTilesTex = createRoofTilesTexture();
	const woodFloorMat = new MeshStandardMaterial({
		map: woodFloorTex,
		roughness: .82,
		metalness: .1
	});
	const marbleFloorMat = new MeshStandardMaterial({
		map: marbleFloorTex,
		roughness: .35,
		metalness: .25
	});
	const wallMat = new MeshStandardMaterial({
		map: gothicWallTex,
		roughness: .85,
		metalness: .06
	});
	const catacombMat = new MeshStandardMaterial({
		map: catacombBrickTex,
		roughness: .9,
		metalness: .05
	});
	const garageWallMat = new MeshStandardMaterial({
		map: garageMetalTex,
		roughness: .65,
		metalness: .5
	});
	const stoneMat = new MeshStandardMaterial({
		map: stoneTileTex,
		roughness: .72,
		metalness: .2
	});
	const bathroomTileMat = new MeshStandardMaterial({
		map: bathroomTileTex,
		roughness: .35,
		metalness: .1
	});
	const ceramicMat = new MeshStandardMaterial({
		color: 14870768,
		roughness: .25,
		metalness: .05
	});
	const mirrorMat = new MeshStandardMaterial({
		map: mirrorTex,
		roughness: .1,
		metalness: .85
	});
	const clockFaceMat = new MeshStandardMaterial({
		map: clockFaceTex,
		roughness: .4,
		metalness: .1
	});
	new MeshStandardMaterial({
		map: curtainTex,
		roughness: .9,
		metalness: .05,
		side: 2
	});
	const gasStoveMat = new MeshStandardMaterial({
		map: gasStoveTex,
		roughness: .35,
		metalness: .7
	});
	const lpgCylinderMat = new MeshStandardMaterial({
		map: lpgCylinderTex,
		roughness: .5,
		metalness: .2
	});
	const strangeLogoMat = new MeshStandardMaterial({
		map: strangeLogoTex,
		roughness: .35,
		metalness: .8
	});
	const ceilingMat = new MeshStandardMaterial({
		map: ceilingTex,
		roughness: .82,
		metalness: .1,
		side: 2
	});
	const roofTilesMat = new MeshStandardMaterial({
		map: roofTilesTex,
		roughness: .85,
		metalness: .15,
		side: 2
	});
	const waterMat = new MeshStandardMaterial({
		color: 889992,
		roughness: .1,
		metalness: .45,
		transparent: true,
		opacity: .82
	});
	const darkTeakMat = new MeshStandardMaterial({
		color: 1773836,
		roughness: .65,
		metalness: .15
	});
	const brassMat = new MeshStandardMaterial({
		color: 13147458,
		roughness: .32,
		metalness: .88
	});
	const ironMat = new MeshStandardMaterial({
		color: 1974825,
		roughness: .55,
		metalness: .78
	});
	const steelMat = new MeshStandardMaterial({
		color: 13358561,
		metalness: .85,
		roughness: .25
	});
	function attachItemGlint(parent, color = 16498468, radius = .22) {
		const ring = new Mesh(new TorusGeometry(radius, .012, 6, 18), new MeshBasicMaterial({
			color,
			transparent: true,
			opacity: .55
		}));
		ring.rotation.x = Math.PI / 2;
		ring.position.y = .03;
		parent.add(ring);
		glintRings.push(ring);
	}
	function addMoonbeam(x, y, z, rotY) {
		const beamGeo = new ConeGeometry(1.5, 5.2, 12, 1, true);
		const beamMat = new MeshBasicMaterial({
			color: 6333946,
			transparent: true,
			opacity: .055,
			depthWrite: false,
			side: 2,
			blending: 2
		});
		const beam = new Mesh(beamGeo, beamMat);
		beam.position.set(x, y, z);
		beam.rotation.order = "YXZ";
		beam.rotation.y = rotY;
		beam.rotation.x = .48;
		root.add(beam);
	}
	function addWall(x, y, z, w, h, d, mat = wallMat) {
		const geo = new BoxGeometry(w, h, d);
		const mesh = new Mesh(geo, mat);
		mesh.position.set(x, y + h / 2, z);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		root.add(mesh);
		if (h >= 3) {
			const skirtH = .24;
			const skirtGeo = new BoxGeometry(w > d ? w + .05 : w + .06, skirtH, d > w ? d + .05 : d + .06);
			const skirtMesh = new Mesh(skirtGeo, darkTeakMat);
			skirtMesh.position.set(x, y + skirtH / 2, z);
			root.add(skirtMesh);
			const crownH = .14;
			const crownGeo = new BoxGeometry(w > d ? w + .04 : w + .05, crownH, d > w ? d + .04 : d + .05);
			const crownMesh = new Mesh(crownGeo, darkTeakMat);
			crownMesh.position.set(x, y + h - crownH / 2, z);
			root.add(crownMesh);
		}
		colliders.push(new Box3().setFromObject(mesh));
		return mesh;
	}
	function addFloor(x, y, z, w, d, mat = woodFloorMat) {
		const geo = new PlaneGeometry(w, d);
		const mesh = new Mesh(geo, mat);
		mesh.rotation.x = -Math.PI / 2;
		mesh.position.set(x, y, z);
		mesh.receiveShadow = true;
		root.add(mesh);
		return mesh;
	}
	function addCeiling(x, y, z, w, d, mat = ceilingMat) {
		const geo = new PlaneGeometry(w, d);
		const mesh = new Mesh(geo, mat);
		mesh.rotation.x = Math.PI / 2;
		mesh.position.set(x, y, z);
		mesh.receiveShadow = true;
		root.add(mesh);
		const rafterSpacing = 2.8;
		for (let rz = z - d / 2 + 1.3; rz <= z + d / 2 - .8; rz += rafterSpacing) {
			const rafter = new Mesh(new BoxGeometry(w, .3, .26), darkTeakMat);
			rafter.position.set(x, y - .15, rz);
			root.add(rafter);
		}
		return mesh;
	}
	addFloor(10, 0, 4.5, 20, 25, woodFloorMat);
	addFloor(-7.5, 0, 4.5, 15, 25, stoneMat);
	addFloor(-17.5, 0, 8.5, 5, 17, stoneMat);
	addFloor(-19.65, 0, -4, .7, 8, stoneMat);
	addFloor(-17.15, 0, -7.5, 4.3, 1, stoneMat);
	addFloor(0, .015, 7.5, 12, 19, marbleFloorMat);
	addFloor(0, 0, 24, 24, 14, stoneMat);
	addFloor(0, -.04, 43, 64, 26, stoneMat);
	addFloor(18, .006, 24, 12, 14, garageWallMat);
	addFloor(0, 0, -14, 40, 12, stoneMat);
	addCeiling(13, 4.3, 4.5, 14, 25);
	addCeiling(-13, 4.3, 4.5, 14, 25);
	addCeiling(0, 4.3, 12.25, 12, 9.5);
	addCeiling(0, 4.3, -14, 40, 12);
	addFloor(0, 4.5, -4.75, 8, 6.5, woodFloorMat);
	addFloor(-2.9, 4.5, 3, 1.8, 9, woodFloorMat);
	addFloor(2.9, 4.5, 3, 1.8, 9, woodFloorMat);
	addFloor(0, 4.5, 8, 7.6, 1.5, woodFloorMat);
	addFloor(12, 4.5, 0, 16, 16, woodFloorMat);
	addFloor(-12, 4.5, 0, 16, 16, woodFloorMat);
	addFloor(0, 4.5, -14, 16, 12, marbleFloorMat);
	addFloor(14, 4.5, -14, 12, 12, woodFloorMat);
	addFloor(-12, 4.5, -12, 8, 8, woodFloorMat);
	const mandalaMesh = new Mesh(new PlaneGeometry(5.6, 5.6), new MeshBasicMaterial({
		map: mandalaTex,
		transparent: true,
		opacity: .92,
		depthWrite: false
	}));
	mandalaMesh.rotation.x = -Math.PI / 2;
	mandalaMesh.position.set(0, 4.525, -14);
	root.add(mandalaMesh);
	addCeiling(0, 8.6, 0, 8, 17);
	addCeiling(12, 8.6, 0, 16, 16);
	addCeiling(-12, 8.6, -3.8, 16, 8.4);
	addCeiling(-13.7, 8.6, 4.2, 12.6, 7.6);
	addCeiling(-4.3, 8.6, 4.2, .6, 7.6);
	addCeiling(-6, 8.6, 7.6, 2.8, .8);
	addCeiling(0, 8.6, -14, 16, 12);
	addCeiling(14, 8.6, -14, 12, 12);
	addCeiling(-12, 8.6, -12, 8, 8);
	addFloor(0, 8.8, -5.8, 24, 12.4, woodFloorMat);
	addFloor(-9.7, 8.8, 4.2, 4.6, 7.6, woodFloorMat);
	addFloor(3.7, 8.8, 4.2, 16.6, 7.6, woodFloorMat);
	addFloor(-6, 8.8, 7.6, 2.8, .8, woodFloorMat);
	const atticSteps = 18;
	for (let s = 0; s < atticSteps; s++) {
		const sy = 4.5 + (s + .5) * (4.3 / atticSteps);
		const sz = 6.8 - s * (6.2 / atticSteps);
		const step = new Mesh(new BoxGeometry(2.35, .22, .42), darkTeakMat);
		step.position.set(-6, sy, sz);
		step.receiveShadow = true;
		root.add(step);
	}
	const atticRailW = new Mesh(new BoxGeometry(.14, 1.05, 6.9), brassMat);
	atticRailW.position.set(-7.38, 9.32, 3.85);
	root.add(atticRailW);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-7.38, 9.35, 3.85), new Vector3(.22, 1.3, 6.9)));
	const atticRailE = new Mesh(new BoxGeometry(.14, 1.05, 6.9), brassMat);
	atticRailE.position.set(-4.62, 9.32, 3.85);
	root.add(atticRailE);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-4.62, 9.35, 3.85), new Vector3(.22, 1.3, 6.9)));
	const atticRailS = new Mesh(new BoxGeometry(2.9, 1.05, .14), brassMat);
	atticRailS.position.set(-6, 9.32, 7.28);
	root.add(atticRailS);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-6, 9.35, 7.28), new Vector3(2.9, 1.3, .22)));
	const roofSlopeWest = new Mesh(new BoxGeometry(13.8, .18, 22), roofTilesMat);
	roofSlopeWest.rotation.set(0, 0, .3);
	roofSlopeWest.position.set(-6.4, 14.1, -2);
	root.add(roofSlopeWest);
	const roofSlopeEast = new Mesh(new BoxGeometry(13.8, .18, 22), roofTilesMat);
	roofSlopeEast.rotation.set(0, 0, -.3);
	roofSlopeEast.position.set(6.4, 14.1, -2);
	root.add(roofSlopeEast);
	const roofRidge = new Mesh(new BoxGeometry(.75, .55, 22), darkTeakMat);
	roofRidge.position.set(0, 16.05, -2);
	root.add(roofRidge);
	const WH = 4.2;
	const TH = .4;
	addWall(-10.5, 0, 17, 19, WH, TH);
	addWall(0, 3.2, 17, 2, 1, TH);
	addWall(7.5, 0, 17, 13, WH, TH);
	addWall(15, 2.8, 17, 2, 1.4, TH);
	addWall(17.1, 0, 17, 2.2, WH, TH);
	for (const pz of [
		2,
		6,
		10,
		14.5
	]) for (const px of [-6, 6]) {
		const pGroup = new Group();
		pGroup.position.set(px, 0, pz);
		const base = new Mesh(new BoxGeometry(.55, .4, .55), stoneMat);
		base.position.y = .2;
		const shaft = new Mesh(new CylinderGeometry(.18, .22, 3.4, 8), darkTeakMat);
		shaft.position.y = 2.1;
		const cap = new Mesh(new BoxGeometry(.65, .35, .65), darkTeakMat);
		cap.position.y = 3.95;
		pGroup.add(base, shaft, cap);
		root.add(pGroup);
		colliders.push(new Box3().setFromCenterAndSize(new Vector3(px, 2, pz), new Vector3(.55, 4, .55)));
	}
	addWall(20, 0, -1.5, TH, WH, 37);
	addWall(-20, 0, -1.5, TH, WH, 37);
	addWall(-10.9, 0, -8, 18.2, WH, TH);
	addWall(0, 3, -8, 3.6, 1.2, TH);
	addWall(4.1, 0, -8, 4.6, WH, TH);
	addWall(7.8, 3, -8, 2.8, 1.2, TH);
	addWall(14.6, 0, -8, 10.8, WH, TH);
	addWall(0, 0, -20, 40, WH, TH);
	addWall(-6, 0, -10.5, TH, WH, 5);
	addWall(-6, 0, -17.5, TH, WH, 5);
	addWall(-6, 2.8, -14, TH, 1.4, 2);
	addWall(6, 0, -10.5, TH, WH, 5);
	addWall(6, 0, -17.5, TH, WH, 5);
	addWall(6, 2.8, -14, TH, 1.4, 2);
	const breakerGroup = new Group();
	breakerGroup.position.set(5.58, 1.5, 14.5);
	breakerGroup.rotation.y = -Math.PI / 2;
	const breakerHousing = new Mesh(new BoxGeometry(.55, .78, .18), new MeshStandardMaterial({
		map: breakerTex,
		roughness: .4,
		metalness: .65
	}));
	const breakerLever = new Mesh(new BoxGeometry(.1, .22, .08), brassMat);
	breakerLever.position.set(.32, 0, .05);
	const breakerLedMesh = new Mesh(new SphereGeometry(.045, 8, 8), new MeshBasicMaterial({ color: 2278750 }));
	breakerLedMesh.position.set(0, .45, .08);
	breakerGroup.add(breakerHousing, breakerLever, breakerLedMesh);
	root.add(breakerGroup);
	interactives.push({
		id: "main-breaker-box",
		type: "breaker_box",
		name: "Main Power Breaker Box",
		position: new Vector3(5.45, 1.5, 14.5),
		mesh: breakerGroup,
		prompt: "Inspect Main Power Breaker [E]"
	});
	addWall(9.5, 0, 10.5, 7, WH, TH);
	addWall(17.5, 0, 10.5, 5, WH, TH);
	addWall(13.5, 2.8, 10.5, 2.5, 1.4, TH);
	const pujaAltar = new Mesh(new BoxGeometry(2, .9, 1), darkTeakMat);
	pujaAltar.position.set(17.5, .45, 15.8);
	root.add(pujaAltar);
	colliders.push(new Box3().setFromObject(pujaAltar));
	const pujaCarpet = new Mesh(new PlaneGeometry(3.5, 4.5), new MeshStandardMaterial({
		color: 8917815,
		roughness: .9
	}));
	pujaCarpet.rotation.x = -Math.PI / 2;
	pujaCarpet.position.set(13.5, .015, 13.5);
	root.add(pujaCarpet);
	const bellGroup = new Group();
	bellGroup.position.set(13.5, 3.2, 13.5);
	const bellChain = new Mesh(new CylinderGeometry(.015, .015, .9), brassMat);
	bellChain.position.y = .45;
	const bellBody = new Mesh(new ConeGeometry(.2, .35, 12), brassMat);
	bellGroup.add(bellChain, bellBody);
	root.add(bellGroup);
	const mantraWardMat = new MeshBasicMaterial({
		color: 16498468,
		transparent: true,
		opacity: .72,
		side: 2
	});
	const pujaWestWard = new Mesh(new PlaneGeometry(.16, 6.2), mantraWardMat);
	pujaWestWard.rotation.x = -Math.PI / 2;
	pujaWestWard.position.set(6.15, .02, 13.75);
	const pujaNorthWard = new Mesh(new PlaneGeometry(2.6, .16), mantraWardMat);
	pujaNorthWard.rotation.x = -Math.PI / 2;
	pujaNorthWard.position.set(14, .02, 10.65);
	const mantraAuraRing = new Mesh(new RingGeometry(1.45, 1.6, 28), mantraWardMat);
	mantraAuraRing.rotation.x = -Math.PI / 2;
	mantraAuraRing.position.set(13.5, .022, 13.5);
	root.add(pujaWestWard, pujaNorthWard, mantraAuraRing);
	addWall(9.5, 0, 1.5, 7, WH, TH);
	addWall(17.5, 0, 1.5, 5, WH, TH);
	addWall(13.5, 2.8, 1.5, 2.5, 1.4, TH);
	const diningTable = new Mesh(new BoxGeometry(4, .1, 1.6), darkTeakMat);
	diningTable.position.set(13.5, .85, -3.5);
	root.add(diningTable);
	for (const dx of [-1.7, 1.7]) for (const dz of [-.65, .65]) {
		const leg = new Mesh(new CylinderGeometry(.06, .04, .82, 8), darkTeakMat);
		leg.position.set(13.5 + dx, .41, -3.5 + dz);
		root.add(leg);
	}
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(13.5, .45, -3.5), new Vector3(4, .9, 1.6)));
	const candleGlow = new PointLight(16750899, 1.1, 7, 1.8);
	candleGlow.position.set(13.5, 1.5, -3.5);
	root.add(candleGlow);
	flickerLights.push(candleGlow);
	addWall(-16.5, 0, 5, 7, WH, TH);
	addWall(-8.5, 0, 5, 5, WH, TH);
	addWall(-12, 2.8, 5, 2, 1.4, TH);
	const tantricTex = createTantricWallWritingTexture();
	const tantricMat = new MeshBasicMaterial({
		map: tantricTex,
		transparent: true,
		opacity: .9,
		depthWrite: false
	});
	const bloodDecal1 = new Mesh(new PlaneGeometry(1.8, 1.8), tantricMat);
	bloodDecal1.position.set(-19.77, 2.3, 14.5);
	bloodDecal1.rotation.y = Math.PI / 2;
	root.add(bloodDecal1);
	const bloodDecal2 = new Mesh(new PlaneGeometry(2, 2), tantricMat);
	bloodDecal2.position.set(-3.58, 6.4, -2.5);
	bloodDecal2.rotation.y = Math.PI / 2;
	root.add(bloodDecal2);
	for (const ax of [-19.35, -15]) {
		const pillar = new Mesh(new BoxGeometry(.45, 3.3, .45), stoneMat);
		pillar.position.set(ax, 1.65, 0);
		root.add(pillar);
		colliders.push(new Box3().setFromCenterAndSize(new Vector3(ax, 1.65, 0), new Vector3(.45, 3.3, .45)));
	}
	const basementHeader = new Mesh(new BoxGeometry(4.8, .75, .45), stoneMat);
	basementHeader.position.set(-17.175, 3.45, 0);
	root.add(basementHeader);
	const signTex = createBasementSignTexture();
	const signMesh = new Mesh(new PlaneGeometry(2.7, .85), new MeshBasicMaterial({ map: signTex }));
	signMesh.position.set(-17.175, 3.35, .24);
	root.add(signMesh);
	const cryptSteps = 15;
	for (let s = 0; s < cryptSteps; s++) {
		const sy = -(s + .5) * (3 / cryptSteps);
		const sz = -.22 - s * (6.78 / cryptSteps);
		const step = new Mesh(new BoxGeometry(3.9, .24, .52), stoneMat);
		step.position.set(-17.15, sy, sz);
		step.receiveShadow = true;
		root.add(step);
	}
	const cryptGuardRail = new Mesh(new BoxGeometry(.14, 1.05, 7), ironMat);
	cryptGuardRail.position.set(-15, .52, -3.7);
	root.add(cryptGuardRail);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-15, .55, -3.7), new Vector3(.22, 1.4, 7)));
	const cryptGuardWest = new Mesh(new BoxGeometry(.14, 1.05, 7), ironMat);
	cryptGuardWest.position.set(-19.35, .52, -3.7);
	root.add(cryptGuardWest);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-19.35, .55, -3.7), new Vector3(.22, 1.4, 7)));
	const cryptGuardNorth = new Mesh(new BoxGeometry(4.5, 1.05, .14), ironMat);
	cryptGuardNorth.position.set(-17.175, .52, -7.2);
	root.add(cryptGuardNorth);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-17.175, .55, -7.2), new Vector3(4.5, 1.4, .22)));
	addFloor(-13, -3, -10.8, 16, 7.6, stoneMat);
	addCeiling(-13, -.25, -14, 16, 14, catacombMat);
	addWall(-21, -3, -14, TH, 2.8, 14, catacombMat);
	addWall(-5, -3, -16.8, TH, 2.8, 8.4, catacombMat);
	addWall(-5, -3, -8.4, TH, 2.8, 2.8, catacombMat);
	addWall(-5, -.95, -11.2, TH, .75, 2.8, catacombMat);
	addWall(-13, -3, -21, 16, 2.8, TH, catacombMat);
	addWall(-10, -3, -7, 10, 2.8, TH, catacombMat);
	addWall(-20, -3, -7, 2, 2.8, TH, catacombMat);
	addFloor(0, -3, -11.5, 10, 9, stoneMat);
	addCeiling(0, -.25, -11.5, 10, 9, catacombMat);
	addWall(5, -3, -11.5, TH, 2.8, 9, catacombMat);
	addWall(0, -3, -16, 10, 2.8, TH, catacombMat);
	addWall(0, -3, -7, 10, 2.8, TH, catacombMat);
	const vaultLight = new PointLight(14427686, 1.35, 10, 1.6);
	vaultLight.position.set(.5, -.8, -11.5);
	root.add(vaultLight);
	flickerLights.push(vaultLight);
	const canalWater = new Mesh(new PlaneGeometry(16, 6.4), waterMat);
	canalWater.rotation.x = -Math.PI / 2;
	canalWater.position.set(-13, -3.28, -17.8);
	root.add(canalWater);
	const cryptLight1 = new PointLight(1357990, 1.6, 12, 1.6);
	cryptLight1.position.set(-13, -.9, -12.5);
	root.add(cryptLight1);
	flickerLights.push(cryptLight1);
	const cryptLight2 = new PointLight(16096779, 1.2, 9, 1.8);
	cryptLight2.position.set(-17.2, -1.2, -4);
	root.add(cryptLight2);
	flickerLights.push(cryptLight2);
	const dockGateGroup = new Group();
	dockGateGroup.position.set(-12, -3, -14.6);
	const cryptBarsGroup = new Group();
	for (let bx = -1.6; bx <= 1.6; bx += .32) {
		const b = new Mesh(new CylinderGeometry(.03, .03, 2.4, 8), ironMat);
		b.position.set(bx, 1.2, 0);
		cryptBarsGroup.add(b);
	}
	dockGateGroup.add(cryptBarsGroup);
	const cryptSealMesh = new Mesh(new PlaneGeometry(2.6, 2.2), new MeshBasicMaterial({
		map: mandalaTex,
		transparent: true,
		opacity: .9,
		side: 2
	}));
	cryptSealMesh.position.set(0, 1.3, .06);
	dockGateGroup.add(cryptSealMesh);
	const boatGroup = new Group();
	boatGroup.position.set(0, -.22, -2.1);
	boatGroup.rotation.y = Math.PI / 2;
	const hull = new Mesh(new BoxGeometry(3.2, .45, 1.25), darkTeakMat);
	hull.castShadow = true;
	const bench1 = new Mesh(new BoxGeometry(.32, .08, 1.15), brassMat);
	bench1.position.set(-.6, .22, 0);
	const bench2 = new Mesh(new BoxGeometry(.32, .08, 1.15), brassMat);
	bench2.position.set(.6, .22, 0);
	const boatLantern = new Mesh(new SphereGeometry(.1, 8, 8), new MeshBasicMaterial({ color: 16707722 }));
	boatLantern.position.set(-1.45, .42, 0);
	boatGroup.add(hull, bench1, bench2, boatLantern);
	dockGateGroup.add(boatGroup);
	root.add(dockGateGroup);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-12, -2, -14.8), new Vector3(14, 2.2, .5)));
	interactives.push({
		id: "escape-boat-dock",
		type: "escape_boat",
		name: "Underground River Escape Boat",
		position: new Vector3(-12, -2, -13.9),
		mesh: dockGateGroup,
		prompt: "Inspect Flooded Canal Boat [E]",
		action: () => {
			if (gameState.cellarBarsPried) cryptBarsGroup.visible = false;
			if (gameState.cellarSealBroken) cryptSealMesh.visible = false;
		}
	});
	const stepCount = 20;
	const stairWidth = 3.4;
	const startZ = 7.5;
	const dz = -9 / stepCount;
	const dy = 4.5 / stepCount;
	for (let s = 0; s < stepCount; s++) {
		const stepMesh = new Mesh(new BoxGeometry(stairWidth, dy, Math.abs(dz) + .05), darkTeakMat);
		stepMesh.position.set(0, s * dy + dy / 2, startZ + s * dz);
		stepMesh.receiveShadow = true;
		root.add(stepMesh);
	}
	const railLeft = new Mesh(new BoxGeometry(.15, 1.1, 9.5), brassMat);
	railLeft.position.set(-1.8, 2.7, 3);
	railLeft.rotation.x = .44;
	root.add(railLeft);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-1.85, 2.5, 3), new Vector3(.25, 4.5, 9.5)));
	const railRight = new Mesh(new BoxGeometry(.15, 1.1, 9.5), brassMat);
	railRight.position.set(1.8, 2.7, 3);
	railRight.rotation.x = .44;
	root.add(railRight);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(1.85, 2.5, 3), new Vector3(.25, 4.5, 9.5)));
	const mezRailL = new Mesh(new BoxGeometry(.1, 1.1, 9.2), brassMat);
	mezRailL.position.set(-2, 5.05, 3);
	root.add(mezRailL);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-2, 5.05, 3), new Vector3(.2, 1.2, 9.2)));
	const mezRailR = new Mesh(new BoxGeometry(.1, 1.1, 9.2), brassMat);
	mezRailR.position.set(2, 5.05, 3);
	root.add(mezRailR);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(2, 5.05, 3), new Vector3(.2, 1.2, 9.2)));
	const mezRailS = new Mesh(new BoxGeometry(4, 1.1, .1), brassMat);
	mezRailS.position.set(0, 5.05, 8.2);
	root.add(mezRailS);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(0, 5.05, 8.2), new Vector3(4, 1.2, .2)));
	const UWH = 4.1;
	addWall(-3.8, 4.5, -4.4, TH, UWH, 7.2);
	addWall(-3.8, 4.5, 3, TH, UWH, 4.4);
	addWall(-3.8, 7.2, 6.6, TH, 1.4, 2.8);
	addWall(-3.8, 7.2, 0, TH, 1.4, 1.6);
	addWall(3.8, 4.5, -4.4, TH, UWH, 7.2);
	addWall(3.8, 4.5, 4.4, TH, UWH, 7.2);
	addWall(3.8, 7.2, 0, TH, 1.4, 1.6);
	addWall(-2.2, 4.5, -8, 2.5, UWH, TH);
	addWall(2.2, 4.5, -8, 2.5, UWH, TH);
	addWall(0, 7.2, -8, 2, 1.3, TH);
	addWall(-12, 8.8, -2, TH, 3.5, 20);
	addWall(12, 8.8, -2, TH, 3.5, 20);
	addWall(0, 8.8, -12, 24, 4.5, TH);
	addWall(0, 8.8, 8, 24, 4.5, TH);
	addWall(-1, 8.8, -10, TH, 3.1, 4);
	addWall(-1, 11.3, -7, TH, .6, 2);
	addWall(-1, 8.8, -3.75, TH, 3.1, 4.5);
	addWall(1.25, 8.8, -1.5, 4.5, 3.1, TH);
	addWall(4.5, 11.3, -1.5, 2, .6, TH);
	addWall(8.75, 8.8, -1.5, 6.5, 3.1, TH);
	addWall(20, 4.5, 0, TH, UWH, 16);
	addWall(12, 4.5, 8, 16, UWH, TH);
	addWall(7.5, 4.5, -8, 7, UWH, TH);
	addWall(12, 7.2, -8, 2, 1.4, TH);
	addWall(16.5, 4.5, -8, 7, UWH, TH);
	addWall(7.5, 4.5, 0, 7, UWH, TH);
	addWall(17.5, 4.5, 0, 5, UWH, TH);
	addWall(12.5, 7.2, 0, 3, 1.3, TH);
	addWall(20, 4.5, -14, TH, UWH, 12);
	addWall(14, 4.5, -20, 12, UWH, TH);
	addWall(-20, 4.5, 0, TH, UWH, 16);
	addWall(-12, 4.5, 8, 16, UWH, TH);
	addWall(-7.4, 4.5, -8, 6.8, UWH, TH);
	addWall(-16.6, 4.5, -8, 6.8, UWH, TH);
	addWall(-12, 7.2, -8, 2.4, 1.3, TH);
	addWall(-7.5, 4.5, 0, 7, UWH, TH);
	addWall(-17.5, 4.5, 0, 5, UWH, TH);
	addWall(-12.5, 7.2, 0, 3, 1.3, TH);
	addWall(-16, 4.5, -12, TH, UWH, 8);
	addWall(-12, 4.5, -16, 8, UWH, TH);
	addWall(-8, 4.5, -9.5, TH, UWH, 3);
	addWall(-8, 4.5, -16.5, TH, UWH, 7);
	addWall(-8, 7.2, -12, TH, 1.3, 2.5);
	addWall(8, 4.5, -10.5, TH, UWH, 5);
	addWall(8, 4.5, -17.5, TH, UWH, 5);
	addWall(8, 7.2, -14, TH, 1.4, 2);
	addWall(0, 4.5, -20, 16, UWH, TH);
	const secretBookcaseGroup = new Group();
	secretBookcaseGroup.position.set(-13.1, 4.5, -8);
	const shelfLeaf = new Mesh(new BoxGeometry(2.2, 2.7, .45), darkTeakMat);
	shelfLeaf.position.set(1.1, 1.35, 0);
	for (let row = 0; row < 3; row++) for (let bk = 0; bk < 6; bk++) {
		const book = new Mesh(new BoxGeometry(.14, .35, .3), new MeshStandardMaterial({
			color: bk % 2 === 0 ? 8330525 : 9584654,
			roughness: .8
		}));
		book.position.set(.35 + bk * .28, .55 + row * .72, .12);
		secretBookcaseGroup.add(book);
	}
	secretBookcaseGroup.add(shelfLeaf);
	root.add(secretBookcaseGroup);
	const secretBookcaseCollider = new Box3().setFromCenterAndSize(new Vector3(-12, 5.85, -8), new Vector3(2.3, 2.7, .55));
	interactives.push({
		id: "secret-library-bookcase",
		type: "secret_bookcase",
		name: "Revolving Antique Bookshelf",
		position: new Vector3(-12, 5.9, -7.8),
		mesh: secretBookcaseGroup,
		prompt: "Pull Suspicious Book [E]",
		isOpen: false,
		colliderBox: secretBookcaseCollider
	});
	addWall(-12, 0, 24, TH, 3.8, 14.4, stoneMat);
	addWall(12, 0, 18.6, TH, 3.8, 3.2, stoneMat);
	addWall(12, 0, 28.5, TH, 3.8, 5.4, stoneMat);
	addWall(-7.05, 0, 31, 10.1, 3.8, TH, stoneMat);
	addWall(7.05, 0, 31, 10.1, 3.8, TH, stoneMat);
	addWall(0, 3.5, 31, 4.4, .7, .6, stoneMat);
	for (let sx = -11.6; sx <= 11.6; sx += .6) {
		if (Math.abs(sx) < 2.3) continue;
		const spike = new Mesh(new ConeGeometry(.055, .42, 4), ironMat);
		spike.position.set(sx, 4, 31);
		root.add(spike);
	}
	addWall(24, 0, 24, TH, 3.8, 14.4, garageWallMat);
	addWall(21.1, 0, 17, 5.8, 3.8, TH, garageWallMat);
	const garageShutter = new Mesh(new BoxGeometry(12.2, 3.8, .35), garageWallMat);
	garageShutter.position.set(18, 1.9, 31);
	root.add(garageShutter);
	colliders.push(new Box3().setFromObject(garageShutter));
	addCeiling(18, 3.85, 24, 12.4, 14.4, garageWallMat);
	const garageLight = new PointLight(16498468, 1.55, 13, 1.4);
	garageLight.position.set(15, 3.55, 23.8);
	const garageLightEast = new PointLight(16639626, 1.25, 11, 1.45);
	garageLightEast.position.set(21, 3.55, 25.6);
	root.add(garageLight, garageLightEast);
	flickerLights.push(garageLight, garageLightEast);
	const carGroup = new Group();
	carGroup.name = "RedMumbaiBus";
	carGroup.position.set(18, 0, 24);
	const busRedMat = new MeshStandardMaterial({
		color: 13114910,
		roughness: .34,
		metalness: .28
	});
	const busDeepRedMat = new MeshStandardMaterial({
		color: 10033947,
		roughness: .42,
		metalness: .22
	});
	const busCreamMat = new MeshStandardMaterial({
		color: 16708551,
		roughness: .4,
		metalness: .1
	});
	const busChassisMat = new MeshStandardMaterial({
		color: 1120295,
		roughness: .78,
		metalness: .35
	});
	const tireMat = new MeshStandardMaterial({
		color: 1118481,
		roughness: .9
	});
	const windshieldMat = new MeshStandardMaterial({
		color: 3359061,
		roughness: .08,
		metalness: .85,
		transparent: true,
		opacity: .56
	});
	const busSeatMat = new MeshStandardMaterial({
		color: 8330525,
		roughness: .75
	});
	const busPoleMat = new MeshStandardMaterial({
		color: 16436245,
		roughness: .35,
		metalness: .65
	});
	const taillightMat = new MeshStandardMaterial({
		color: 15680580,
		emissive: 8330525,
		emissiveIntensity: .5,
		roughness: .25
	});
	const amberLampMat = new MeshStandardMaterial({
		color: 16096779,
		emissive: 9584654,
		emissiveIntensity: .4,
		roughness: .3
	});
	const destSignTex = createMumbaiBusDestinationTexture();
	const sideLiveryTex = createMumbaiBusSideLiveryTexture();
	const plateTex = createMumbaiBusPlateTexture();
	const destSignMat = new MeshStandardMaterial({
		map: destSignTex,
		emissiveMap: destSignTex,
		emissive: 16707722,
		emissiveIntensity: .65,
		roughness: .28
	});
	const sideLiveryMat = new MeshStandardMaterial({
		map: sideLiveryTex,
		roughness: .38,
		metalness: .15
	});
	const plateMat = new MeshStandardMaterial({
		map: plateTex,
		roughness: .4
	});
	const underFrame = new Mesh(new BoxGeometry(2.34, .28, 7.15), busChassisMat);
	underFrame.position.set(0, .44, 0);
	carGroup.add(underFrame);
	const lowerBody = new Mesh(new BoxGeometry(2.42, 1, 7.26), busRedMat);
	lowerBody.position.set(0, 1.06, 0);
	lowerBody.castShadow = true;
	lowerBody.receiveShadow = true;
	carGroup.add(lowerBody);
	const frontCreamStripe = new Mesh(new BoxGeometry(2.44, .14, 7.28), busCreamMat);
	frontCreamStripe.position.set(0, 1.5, 0);
	const lowerSkirtTrim = new Mesh(new BoxGeometry(2.44, .08, 7.28), busCreamMat);
	lowerSkirtTrim.position.set(0, .66, 0);
	carGroup.add(frontCreamStripe, lowerSkirtTrim);
	for (const sx of [-1, 1]) {
		const sideBanner = new Mesh(new PlaneGeometry(2.8, .62), sideLiveryMat);
		sideBanner.position.set(sx * 1.222, 1.08, -.15);
		sideBanner.rotation.y = sx * (Math.PI / 2);
		carGroup.add(sideBanner);
	}
	const interiorDeck = new Mesh(new BoxGeometry(2.26, .08, 6.95), busChassisMat);
	interiorDeck.position.set(0, .85, 0);
	carGroup.add(interiorDeck);
	for (let rowZ = -2.5; rowZ <= 2.2; rowZ += .95) {
		for (const sx of [-.68, .68]) {
			const seatBack = new Mesh(new BoxGeometry(.56, .52, .12), busSeatMat);
			seatBack.position.set(sx, 1.38, rowZ - .16);
			const seatCushion = new Mesh(new BoxGeometry(.56, .12, .42), busSeatMat);
			seatCushion.position.set(sx, 1.12, rowZ);
			carGroup.add(seatBack, seatCushion);
		}
		const grabPole = new Mesh(new CylinderGeometry(.022, .022, 1.78, 8), busPoleMat);
		grabPole.position.set(.32, 1.78, rowZ);
		carGroup.add(grabPole);
	}
	const steeringWheel = new Mesh(new TorusGeometry(.2, .025, 8, 16), busChassisMat);
	steeringWheel.rotation.x = Math.PI / 3;
	steeringWheel.position.set(.66, 1.56, 2.95);
	carGroup.add(steeringWheel);
	const roofDeck = new Mesh(new BoxGeometry(2.42, .36, 7.26), busRedMat);
	roofDeck.position.set(0, 2.74, 0);
	roofDeck.castShadow = true;
	const roofCrown = new Mesh(new BoxGeometry(2.28, .14, 7.08), busDeepRedMat);
	roofCrown.position.set(0, 2.96, 0);
	const roofCreamBorder = new Mesh(new BoxGeometry(2.44, .07, 7.28), busCreamMat);
	roofCreamBorder.position.set(0, 2.57, 0);
	carGroup.add(roofDeck, roofCrown, roofCreamBorder);
	for (const sx of [-1.17, 1.17]) {
		for (let pz = -3.56; pz <= 3.57; pz += 1.19) {
			const pillar = new Mesh(new BoxGeometry(.09, 1.04, .12), busRedMat);
			pillar.position.set(sx, 2.06, pz);
			carGroup.add(pillar);
		}
		const sideGlass = new Mesh(new PlaneGeometry(6.95, .92), windshieldMat);
		sideGlass.position.set(sx > 0 ? 1.19 : -1.19, 2.06, 0);
		sideGlass.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
		carGroup.add(sideGlass);
	}
	for (const dz of [2.52, -2.15]) {
		const doorFrame = new Mesh(new BoxGeometry(.08, 1.92, .96), busChassisMat);
		doorFrame.position.set(-1.205, 1.56, dz);
		const doorPane = new Mesh(new BoxGeometry(.09, 1.78, .86), busDeepRedMat);
		doorPane.position.set(-1.21, 1.56, dz);
		const doorGlass = new Mesh(new PlaneGeometry(.68, .78), windshieldMat);
		doorGlass.position.set(-1.258, 1.96, dz);
		doorGlass.rotation.y = -Math.PI / 2;
		carGroup.add(doorFrame, doorPane, doorGlass);
	}
	const frontWindshield = new Mesh(new PlaneGeometry(2.14, .96), windshieldMat);
	frontWindshield.position.set(0, 2.06, 3.635);
	const frontCenterDivider = new Mesh(new BoxGeometry(.09, 1.04, .08), busChassisMat);
	frontCenterDivider.position.set(0, 2.06, 3.63);
	carGroup.add(frontWindshield, frontCenterDivider);
	for (const wx of [-.55, .55]) {
		const wiper = new Mesh(new BoxGeometry(.46, .035, .03), busChassisMat);
		wiper.position.set(wx, 1.72, 3.65);
		wiper.rotation.z = .25;
		carGroup.add(wiper);
	}
	const destHousing = new Mesh(new BoxGeometry(1.72, .34, .14), busChassisMat);
	destHousing.position.set(0, 2.75, 3.62);
	const destBoard = new Mesh(new PlaneGeometry(1.62, .28), destSignMat);
	destBoard.position.set(0, 2.75, 3.695);
	carGroup.add(destHousing, destBoard);
	for (const sx of [-1, 1]) {
		const arm = new Mesh(new BoxGeometry(.24, .03, .03), steelMat);
		arm.position.set(sx * 1.32, 2.25, 3.55);
		const mirror = new Mesh(new BoxGeometry(.06, .32, .16), busChassisMat);
		mirror.position.set(sx * 1.43, 2.15, 3.58);
		carGroup.add(arm, mirror);
	}
	const grille = new Mesh(new BoxGeometry(1.42, .48, .08), busChassisMat);
	grille.position.set(0, .98, 3.64);
	for (let barY = -.15; barY <= .15; barY += .1) {
		const slat = new Mesh(new BoxGeometry(1.32, .03, .1), steelMat);
		slat.position.set(0, .98 + barY, 3.65);
		carGroup.add(slat);
	}
	const frontBumper = new Mesh(new BoxGeometry(2.48, .22, .22), busChassisMat);
	frontBumper.position.set(0, .44, 3.68);
	const frontPlate = new Mesh(new PlaneGeometry(.58, .16), plateMat);
	frontPlate.position.set(0, .45, 3.795);
	carGroup.add(grille, frontBumper, frontPlate);
	const rearGlass = new Mesh(new PlaneGeometry(1.86, .72), windshieldMat);
	rearGlass.position.set(0, 2.1, -3.635);
	rearGlass.rotation.y = Math.PI;
	const rearLouvers = new Mesh(new BoxGeometry(1.48, .56, .08), busChassisMat);
	rearLouvers.position.set(0, 1.02, -3.64);
	const rearBumper = new Mesh(new BoxGeometry(2.48, .22, .22), busChassisMat);
	rearBumper.position.set(0, .44, -3.68);
	const rearPlate = new Mesh(new PlaneGeometry(.58, .16), plateMat);
	rearPlate.position.set(0, .68, -3.65);
	rearPlate.rotation.y = Math.PI;
	carGroup.add(rearGlass, rearLouvers, rearBumper, rearPlate);
	for (const tx of [-.94, .94]) {
		const tailLamp = new Mesh(new BoxGeometry(.24, .14, .06), taillightMat);
		tailLamp.position.set(tx, .96, -3.64);
		const frontAmber = new Mesh(new BoxGeometry(.18, .09, .06), amberLampMat);
		frontAmber.position.set(tx, 1.24, 3.65);
		carGroup.add(tailLamp, frontAmber);
	}
	for (const vz of [-1.6, 1.2]) {
		const vent = new Mesh(new BoxGeometry(.95, .12, .72), busCreamMat);
		vent.position.set(0, 3.08, vz);
		carGroup.add(vent);
	}
	for (const [wz, tireW] of [[2.18, .3], [-2.05, .42]]) for (const wx of [-1.08, 1.08]) {
		const wheel = new Mesh(new CylinderGeometry(.46, .46, tireW, 18), tireMat);
		wheel.rotation.z = Math.PI / 2;
		wheel.position.set(wx, .46, wz);
		const rim = new Mesh(new CylinderGeometry(.25, .25, tireW + .03, 14), steelMat);
		rim.rotation.z = Math.PI / 2;
		rim.position.set(wx, .46, wz);
		const axleCap = new Mesh(new CylinderGeometry(.1, .1, tireW + .06, 10), busRedMat);
		axleCap.rotation.z = Math.PI / 2;
		axleCap.position.set(wx, .46, wz);
		carGroup.add(wheel, rim, axleCap);
	}
	for (const hx of [-.86, .86]) {
		const bezel = new Mesh(new CylinderGeometry(.145, .145, .06, 14), steelMat);
		bezel.rotation.x = Math.PI / 2;
		bezel.position.set(hx, .96, 3.63);
		carGroup.add(bezel);
		const bulbMesh = new Mesh(new SphereGeometry(.115, 10, 10), new MeshBasicMaterial({ color: 3359061 }));
		bulbMesh.position.set(hx, .96, 3.66);
		carGroup.add(bulbMesh);
		carHeadlightBulbs.push(bulbMesh);
		const hLight = new SpotLight(16710083, 0, 20, Math.PI / 4.8, .45, 1.35);
		hLight.position.set(hx, .98, 3.7);
		hLight.visible = false;
		const hTarget = new Object3D();
		hTarget.position.set(hx, .45, 10);
		carGroup.add(hLight, hTarget);
		hLight.target = hTarget;
		carHeadlights.push(hLight);
	}
	root.add(carGroup);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(18, 1.55, 24), new Vector3(2.52, 3.1, 7.45)));
	interactives.push({
		id: "mumbai-bus-door",
		type: "escape_car",
		name: "Red Mumbai Bus",
		position: new Vector3(16.7, 1.35, 25.4),
		mesh: carGroup,
		prompt: "Inspect Red Mumbai Bus [E]"
	}, {
		id: "mumbai-bus-engine",
		type: "escape_car",
		name: "Red Mumbai Bus",
		position: new Vector3(19.3, 1.25, 24.5),
		mesh: carGroup,
		prompt: "Inspect Red Mumbai Bus [E]"
	});
	const tulsiGroup = new Group();
	tulsiGroup.position.set(0, 0, 24);
	const tulsiBase = new Mesh(new BoxGeometry(1.6, 1.4, 1.6), stoneMat);
	tulsiBase.position.y = .7;
	const plantMesh = new Mesh(new DodecahedronGeometry(.5, 1), new MeshStandardMaterial({
		color: 2046744,
		roughness: .9
	}));
	plantMesh.position.y = 1.9;
	tulsiGroup.add(tulsiBase, plantMesh);
	root.add(tulsiGroup);
	colliders.push(new Box3().setFromObject(tulsiBase));
	const wellGroup = new Group();
	wellGroup.position.set(-6.5, 0, 23);
	const wellRimOuter = new Mesh(new CylinderGeometry(1.6, 1.7, 1.2, 16, 1, true), stoneMat);
	wellRimOuter.position.y = .6;
	const wellWater = new Mesh(new CircleGeometry(1.18, 16), new MeshStandardMaterial({
		color: 463639,
		roughness: .1,
		metalness: .9
	}));
	wellWater.rotation.x = -Math.PI / 2;
	wellWater.position.y = .25;
	const crossBeam = new Mesh(new BoxGeometry(3, .18, .18), darkTeakMat);
	crossBeam.position.set(0, 2.5, 0);
	const wellGlow = new PointLight(2278750, .8, 4, 2);
	wellGlow.position.set(-6.5, .6, 23);
	wellGlow.userData.baseIntensity = .8;
	flickerLights.push(wellGlow);
	wellGroup.add(wellRimOuter, wellWater, crossBeam);
	root.add(wellGroup);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-6.5, .6, 23), new Vector3(3.2, 1.2, 3.2)));
	interactives.push({
		id: "haunted-well",
		type: "diary",
		name: "Ancient Kalapur Well",
		position: new Vector3(-6.5, 1, 21.5),
		mesh: wellGroup,
		prompt: "Examine Ancient Well"
	});
	const gateGroup = new Group();
	gateGroup.position.set(0, 0, 31);
	for (const px of [-1.9, 1.9]) {
		const pillar = new Mesh(new BoxGeometry(.7, 4, .7), stoneMat);
		pillar.position.set(px, 2, 0);
		gateGroup.add(pillar);
		colliders.push(new Box3().setFromCenterAndSize(new Vector3(px, 2, 31), new Vector3(.7, 4, .7)));
	}
	for (let b = -1.45; b <= 1.45; b += .22) {
		if (Math.abs(b) < .08) continue;
		const bar = new Mesh(new CylinderGeometry(.038, .038, 3.4, 8), ironMat);
		bar.position.set(b, 1.7, 0);
		gateGroup.add(bar);
	}
	const gateChainMesh = new Group();
	gateChainMesh.position.set(0, 1.7, 0);
	for (let c = 0; c < 10; c++) {
		const link = new Mesh(new TorusGeometry(.12, .035, 8, 12), ironMat);
		link.position.set((Math.random() - .5) * .4, (Math.random() - .5) * .25, c % 2 === 0 ? .08 : -.08);
		link.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, c * .5);
		gateChainMesh.add(link);
	}
	gateGroup.add(gateChainMesh);
	const lockBody = new Mesh(new BoxGeometry(.24, .28, .1), brassMat);
	lockBody.position.set(0, 1.65, .12);
	gateGroup.add(lockBody);
	const gatePadlockMesh = lockBody;
	root.add(gateGroup);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(0, 1.8, 31), new Vector3(3.2, 3.6, .5)));
	const exitDoorMesh = new Group();
	exitDoorMesh.position.set(-1, 0, 17);
	const doorLeaf = new Mesh(new BoxGeometry(2, 3.2, .15), new MeshStandardMaterial({
		map: doorTex,
		roughness: .8
	}));
	doorLeaf.position.set(1, 1.6, 0);
	exitDoorMesh.add(doorLeaf);
	const frameMountMesh = new Mesh(new PlaneGeometry(.9, 1.15), new MeshStandardMaterial({
		map: emptyMountTex,
		roughness: .5,
		metalness: .4
	}));
	frameMountMesh.position.set(1, 1.7, -.09);
	frameMountMesh.rotation.y = Math.PI;
	exitDoorMesh.add(frameMountMesh);
	const placedFrameMesh = new Mesh(new BoxGeometry(.95, 1.2, .06), new MeshStandardMaterial({
		map: portraitTex,
		roughness: .4,
		metalness: .5
	}));
	placedFrameMesh.position.set(1, 1.7, -.09);
	placedFrameMesh.rotation.y = Math.PI;
	placedFrameMesh.visible = false;
	exitDoorMesh.add(placedFrameMesh);
	root.add(exitDoorMesh);
	interactives.push({
		id: "exit-door",
		type: "door",
		name: "Grand Exit Door",
		position: new Vector3(0, 1.6, 16.5),
		mesh: exitDoorMesh,
		prompt: "Examine Grand Exit Door",
		doorId: "exitDoor",
		colliderBox: new Box3().setFromCenterAndSize(new Vector3(0, 1.6, 17), new Vector3(2.1, 3.2, .35))
	});
	const escapeTriggerMesh = new Mesh(new BoxGeometry(4, 3, 2), new MeshBasicMaterial({ visible: false }));
	escapeTriggerMesh.position.set(0, 1.5, 30);
	root.add(escapeTriggerMesh);
	interactives.push({
		id: "escape-gate",
		type: "exit_gate",
		name: "Mansion Gate",
		position: new Vector3(0, 1.5, 30),
		mesh: escapeTriggerMesh,
		prompt: "Escape through Iron Gate!"
	});
	function createInteriorDoor(id, name, x, y, z, rotY = 0, reqKey, width = 1.6) {
		const doorGroup = new Group();
		doorGroup.position.set(x, y, z);
		doorGroup.rotation.y = rotY;
		const leaf = new Mesh(new BoxGeometry(width, 2.8, .12), new MeshStandardMaterial({
			map: doorTex,
			roughness: .8
		}));
		leaf.position.set(width / 2, 1.4, 0);
		const handle = new Mesh(new CylinderGeometry(.025, .025, .25), brassMat);
		handle.position.set(width - .2, 1.4, .1);
		doorGroup.add(leaf, handle);
		root.add(doorGroup);
		const centerX = x + Math.cos(rotY) * (width / 2);
		const centerZ = z - Math.sin(rotY) * (width / 2);
		const spanX = Math.abs(Math.cos(rotY)) * width + Math.abs(Math.sin(rotY)) * .28;
		const spanZ = Math.abs(Math.sin(rotY)) * width + Math.abs(Math.cos(rotY)) * .28;
		interactives.push({
			id,
			type: "door",
			name,
			position: new Vector3(centerX, y + 1.4, centerZ),
			mesh: doorGroup,
			prompt: reqKey ? `Unlock ${name}` : `Open ${name}`,
			requiresKey: reqKey,
			doorId: id,
			colliderBox: new Box3().setFromCenterAndSize(new Vector3(centerX, y + 1.4, centerZ), new Vector3(spanX, 2.8, spanZ))
		});
		return doorGroup;
	}
	createInteriorDoor("door-master", "Master Bedroom Door", 3.8, 4.5, .8, Math.PI / 2, "hasBrassKey", 1.6);
	createInteriorDoor("door-guest", "Guest Bedroom Door", -3.8, 4.5, .8, Math.PI / 2, void 0, 1.6);
	createInteriorDoor("door-attic", "Mystic Sanctum Gate", -.95, 4.5, -8, 0, void 0, 1.9);
	createInteriorDoor("door-kitchen", "Kitchen Door", -13, 0, 5, 0, void 0, 1.9);
	createInteriorDoor("door-garage", "Garage Service Door", 14, 0, 17, 0, void 0, 2);
	createInteriorDoor("door-armoury", "Armoury Door", -6, 0, -13, Math.PI / 2, void 0, 2);
	createInteriorDoor("door-servant", "Servant Quarters Door", 6, 0, -13, Math.PI / 2, void 0, 2);
	createInteriorDoor("door-study", "Astrology Study Door", 11, 4.5, -8, 0, void 0, 2);
	createInteriorDoor("door-attic-seance", "Seance Parlor Door", -1, 8.8, -6, Math.PI / 2, void 0, 2);
	function createWardrobe(id, name, x, y, z, rotY = 0) {
		const g = new Group();
		g.position.set(x, y, z);
		g.rotation.y = rotY;
		const body = new Mesh(new BoxGeometry(1.8, 3, 1), darkTeakMat);
		body.position.set(0, 1.5, 0);
		g.add(body);
		root.add(g);
		colliders.push(new Box3().setFromObject(body));
		interactives.push({
			id,
			type: "hiding",
			name,
			position: new Vector3(x, y + 1.5, z),
			mesh: g,
			prompt: `Hide inside ${name}`,
			hidingType: "wardrobe",
			hidingCameraOffset: new Vector3(x, y + 1.6, z)
		});
	}
	function createCharpaiBed(id, name, x, y, z) {
		const g = new Group();
		g.position.set(x, y, z);
		const frame = new Mesh(new BoxGeometry(2.4, .2, 3.2), darkTeakMat);
		frame.position.set(0, .8, 0);
		const mattress = new Mesh(new BoxGeometry(2.2, .25, 3), new MeshStandardMaterial({
			color: 4667437,
			roughness: .9
		}));
		mattress.position.set(0, .95, 0);
		g.add(frame, mattress);
		for (const lx of [-1, 1]) for (const lz of [-1.4, 1.4]) {
			const leg = new Mesh(new CylinderGeometry(.08, .08, .8, 8), darkTeakMat);
			leg.position.set(lx, .4, lz);
			g.add(leg);
		}
		root.add(g);
		colliders.push(new Box3().setFromObject(frame));
		interactives.push({
			id,
			type: "hiding",
			name,
			position: new Vector3(x, y + .5, z),
			mesh: g,
			prompt: `Hide beneath ${name}`,
			hidingType: "underbed",
			hidingCameraOffset: new Vector3(x, y + .35, z)
		});
	}
	createWardrobe("hide-master-wardrobe", "Antique Teak Almirah", 17, 4.5, 4.5, Math.PI);
	createCharpaiBed("hide-master-bed", "Royal Zamindar Bed", 12, 4.5, 4);
	createWardrobe("hide-guest-wardrobe", "Carved Wooden Wardrobe", -17, 4.5, 4.5, 0);
	createCharpaiBed("hide-guest-bed", "Guest Charpai Bed", -12, 4.5, 3.5);
	createWardrobe("hide-foyer-closet", "Foyer Cloak Almirah", -4.2, 0, 2, Math.PI / 2);
	createWardrobe("hide-north-wardrobe", "Trophy Hall Almirah", -3.8, 0, -17.5, 0);
	createWardrobe("hide-armoury-wardrobe", "Armoury Gear Locker", -18.5, 0, -10.5, Math.PI / 2);
	createCharpaiBed("hide-servant-bed", "Servant Charpai Cot", 11.5, 0, -17.5);
	createWardrobe("hide-study-wardrobe", "Astrology Archive Almirah", 18.6, 4.5, -17.5, -Math.PI / 2);
	createWardrobe("hide-attic-wardrobe", "Attic Dust Trunk Closet", 9.8, 8.8, -8.5, -Math.PI / 2);
	const velvetRedMat = new MeshStandardMaterial({
		color: 7017498,
		roughness: .85
	});
	const diwan = new Mesh(new BoxGeometry(3.6, .58, 1.4), velvetRedMat);
	diwan.position.set(13, .29, 8.6);
	const diwanBack = new Mesh(new BoxGeometry(3.6, .65, .24), darkTeakMat);
	diwanBack.position.set(13, .72, 9.2);
	root.add(diwan, diwanBack);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(13, .5, 8.7), new Vector3(3.6, 1, 1.5)));
	const coffeeTableTop = new Mesh(new BoxGeometry(2, .08, 1.1), darkTeakMat);
	coffeeTableTop.position.set(13, .52, 6.2);
	root.add(coffeeTableTop);
	for (const lx of [-.85, .85]) for (const lz of [-.45, .45]) {
		const leg = new Mesh(new CylinderGeometry(.04, .03, .5, 8), darkTeakMat);
		leg.position.set(13 + lx, .25, 6.2 + lz);
		root.add(leg);
	}
	const brassKettle = new Mesh(new SphereGeometry(.14, 10, 10), brassMat);
	brassKettle.position.set(12.8, .68, 6.2);
	const brassCup = new Mesh(new CylinderGeometry(.05, .04, .1, 8), brassMat);
	brassCup.position.set(13.2, .61, 6.1);
	root.add(brassKettle, brassCup);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(13, .3, 6.2), new Vector3(2, .6, 1.1)));
	const armchair = new Group();
	armchair.position.set(16.6, 0, 5.4);
	armchair.rotation.y = -Math.PI / 3;
	const acSeat = new Mesh(new BoxGeometry(1.05, .45, 1), velvetRedMat);
	acSeat.position.y = .225;
	const acBack = new Mesh(new BoxGeometry(1.05, .72, .2), darkTeakMat);
	acBack.position.set(0, .65, -.4);
	armchair.add(acSeat, acBack);
	root.add(armchair);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(16.6, .5, 5.4), new Vector3(1.1, 1, 1.1)));
	const gramophoneStand = new Group();
	gramophoneStand.position.set(18.6, 0, 2.6);
	const gBase = new Mesh(new BoxGeometry(.85, .9, .85), darkTeakMat);
	gBase.position.y = .45;
	const gHorn = new Mesh(new ConeGeometry(.28, .45, 12, 1, true), brassMat);
	gHorn.position.set(0, 1.15, .1);
	gHorn.rotation.x = .75;
	gramophoneStand.add(gBase, gHorn);
	root.add(gramophoneStand);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(18.6, .55, 2.6), new Vector3(.9, 1.1, .9)));
	for (const cx of [
		12.1,
		13.5,
		14.9
	]) for (const side of [-1.15, 1.15]) {
		const ch = new Group();
		ch.position.set(cx, 0, -3.5 + side);
		ch.rotation.y = side > 0 ? Math.PI : 0;
		const cSeat = new Mesh(new BoxGeometry(.55, .08, .55), darkTeakMat);
		cSeat.position.y = .48;
		const cBack = new Mesh(new BoxGeometry(.55, .62, .07), velvetRedMat);
		cBack.position.set(0, .82, -.24);
		ch.add(cSeat, cBack);
		root.add(ch);
		colliders.push(new Box3().setFromCenterAndSize(new Vector3(cx, .5, -3.5 + side), new Vector3(.58, 1, .58)));
	}
	const diningCupboard = new Mesh(new BoxGeometry(.9, 2.5, 2.6), darkTeakMat);
	diningCupboard.position.set(19.2, 1.25, -3.5);
	root.add(diningCupboard);
	colliders.push(new Box3().setFromObject(diningCupboard));
	const entryBench = new Mesh(new BoxGeometry(2.4, .52, .75), velvetRedMat);
	entryBench.position.set(3.8, .26, 7.2);
	root.add(entryBench);
	colliders.push(new Box3().setFromObject(entryBench));
	const kitchenCounter = new Mesh(new BoxGeometry(6.5, .95, 1.6), stoneMat);
	kitchenCounter.position.set(-13, .475, 15);
	root.add(kitchenCounter);
	colliders.push(new Box3().setFromObject(kitchenCounter));
	const gasStove = new Mesh(new BoxGeometry(1.6, .12, 1), gasStoveMat);
	gasStove.position.set(-14.2, 1.01, 15);
	root.add(gasStove);
	const lpgCylinder = new Mesh(new CylinderGeometry(.32, .32, 1.1, 16), lpgCylinderMat);
	lpgCylinder.position.set(-15.8, .55, 15);
	root.add(lpgCylinder);
	colliders.push(new Box3().setFromObject(lpgCylinder));
	const vintageFridge = new Mesh(new BoxGeometry(1.15, 2.1, 1.05), new MeshStandardMaterial({
		color: 3359061,
		roughness: .4,
		metalness: .45
	}));
	vintageFridge.position.set(-19.1, 1.05, 14.5);
	root.add(vintageFridge);
	colliders.push(new Box3().setFromObject(vintageFridge));
	const pantryCupboard = new Mesh(new BoxGeometry(.95, 2.35, 2.4), darkTeakMat);
	pantryCupboard.position.set(-19.1, 1.175, 8.2);
	root.add(pantryCupboard);
	colliders.push(new Box3().setFromObject(pantryCupboard));
	const kitchenIsland = new Mesh(new BoxGeometry(2.2, .9, 1.15), darkTeakMat);
	kitchenIsland.position.set(-14.2, .45, 9.5);
	root.add(kitchenIsland);
	colliders.push(new Box3().setFromObject(kitchenIsland));
	function createInteractiveWaterTap(id, name, x, y, z, rotY = 0) {
		const tapGroup = new Group();
		tapGroup.position.set(x, y, z);
		tapGroup.rotation.y = rotY;
		const pipe = new Mesh(new CylinderGeometry(.02, .02, .14, 8), brassMat);
		pipe.position.set(0, .07, .05);
		pipe.rotation.x = Math.PI / 3;
		const streamMesh = new Mesh(new CylinderGeometry(.012, .022, .35, 8), waterMat);
		streamMesh.position.set(0, -.15, .1);
		streamMesh.visible = false;
		tapGroup.add(pipe, streamMesh);
		waterStreams.push(streamMesh);
		root.add(tapGroup);
		interactives.push({
			id,
			type: "tap",
			name,
			position: new Vector3(x, y, z),
			mesh: tapGroup,
			prompt: `Turn on ${name} [E]`,
			isOpen: false,
			waterStreamMesh: streamMesh
		});
	}
	createInteractiveWaterTap("tap-kitchen-sink", "Kitchen Tap", -11.2, 1.05, 15.3, Math.PI);
	addFloor(-16.9, .012, 3.4, 6.2, 3.2, bathroomTileMat);
	addWall(-16.9, 0, 1.8, 6.2, WH, .35, wallMat);
	addWall(-13.8, 0, 2.2, .35, WH, .8, wallMat);
	addWall(-13.8, 0, 4.5, .35, WH, 1, wallMat);
	addWall(-13.8, 2.8, 3.3, .35, 1.4, 1.4, wallMat);
	const bathtub = new Mesh(new BoxGeometry(2.1, .65, 1.05), ceramicMat);
	bathtub.position.set(-18.4, .325, 2.45);
	root.add(bathtub);
	colliders.push(new Box3().setFromObject(bathtub));
	const toiletBase = new Mesh(new CylinderGeometry(.24, .22, .45, 12), ceramicMat);
	toiletBase.position.set(-18.9, .225, 4.35);
	const toiletTank = new Mesh(new BoxGeometry(.45, .55, .22), ceramicMat);
	toiletTank.position.set(-19.15, .65, 4.35);
	root.add(toiletBase, toiletTank);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(-18.95, .45, 4.35), new Vector3(.75, .9, .6)));
	const bathSink = new Mesh(new BoxGeometry(.95, .85, .55), ceramicMat);
	bathSink.position.set(-15.6, .425, 2.25);
	root.add(bathSink);
	colliders.push(new Box3().setFromObject(bathSink));
	createInteractiveWaterTap("tap-bath-sink", "Bathroom Tap", -15.6, .92, 2.15, 0);
	const gfMirror = new Mesh(new PlaneGeometry(.85, 1.15), mirrorMat);
	gfMirror.position.set(-15.6, 1.85, 2.02);
	root.add(gfMirror);
	interactives.push({
		id: "haunted-mirror-gf",
		type: "mirror_spook",
		name: "Cracked Silver Mirror",
		position: new Vector3(-15.6, 1.6, 2.35),
		mesh: gfMirror,
		prompt: "Peer into Cracked Mirror [E]"
	});
	for (const [cx, cy, cz, sx, sy, sz] of [
		[
			-8.4,
			0,
			-5.6,
			1.25,
			.9,
			1.25
		],
		[
			-9.9,
			0,
			-5.8,
			1,
			.72,
			1
		],
		[
			-8.2,
			.9,
			-5.7,
			.75,
			.62,
			.75
		],
		[
			-19.1,
			-3,
			-9.2,
			1.15,
			.85,
			1.15
		],
		[
			-6.6,
			-3,
			-11.5,
			1.1,
			.85,
			1.1
		]
	]) {
		const crate = new Mesh(new BoxGeometry(sx, sy, sz), darkTeakMat);
		crate.position.set(cx, cy + sy / 2, cz);
		root.add(crate);
		colliders.push(new Box3().setFromObject(crate));
	}
	for (const [bx, by, bz] of [
		[
			-7.2,
			0,
			-2.5
		],
		[
			-19.5,
			-3,
			-12.6
		],
		[
			-16.2,
			-3,
			-13.2
		]
	]) {
		const barrel = new Mesh(new CylinderGeometry(.38, .42, .95, 12), darkTeakMat);
		barrel.position.set(bx, by + .475, bz);
		root.add(barrel);
		colliders.push(new Box3().setFromObject(barrel));
	}
	const cryptAltar = new Mesh(new BoxGeometry(1.8, .92, .95), stoneMat);
	cryptAltar.position.set(-14.2, -2.54, -8.3);
	root.add(cryptAltar);
	colliders.push(new Box3().setFromObject(cryptAltar));
	for (let t = 0; t < 3; t++) {
		const tire = new Mesh(new TorusGeometry(.36, .14, 10, 16), new MeshStandardMaterial({
			color: 1118481,
			roughness: .9
		}));
		tire.rotation.x = Math.PI / 2;
		tire.position.set(13.4, .14 + t * .26, 28.5);
		root.add(tire);
	}
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(13.4, .45, 28.5), new Vector3(.95, .9, .95)));
	const redToolChest = new Mesh(new BoxGeometry(1.1, 1.15, .75), new MeshStandardMaterial({
		color: 10033947,
		roughness: .45,
		metalness: .4
	}));
	redToolChest.position.set(22.9, .575, 27.2);
	root.add(redToolChest);
	colliders.push(new Box3().setFromObject(redToolChest));
	const crib = new Group();
	crib.position.set(10.2, 4.5, -4.5);
	const cribBase = new Mesh(new BoxGeometry(1.6, .75, 1), darkTeakMat);
	cribBase.position.y = .45;
	crib.add(cribBase);
	root.add(crib);
	colliders.push(new Box3().setFromObject(cribBase));
	const toyChest = new Mesh(new BoxGeometry(1.3, .68, .75), velvetRedMat);
	toyChest.position.set(9.2, 4.84, -6.5);
	root.add(toyChest);
	colliders.push(new Box3().setFromObject(toyChest));
	addFloor(17.8, 4.512, -5.8, 4.4, 4.4, bathroomTileMat);
	addWall(17.8, 4.5, -3.6, 4.4, UWH, .3, wallMat);
	addWall(15.6, 4.5, -6.8, .3, UWH, 2.4, wallMat);
	addWall(15.6, 7.3, -4.8, .3, 1.3, 1.6, wallMat);
	addWall(15.6, 4.5, -3.8, .3, UWH, .4, wallMat);
	const ufTub = new Mesh(new BoxGeometry(2.1, .65, 1.05), ceramicMat);
	ufTub.position.set(18.5, 4.825, -7.2);
	root.add(ufTub);
	colliders.push(new Box3().setFromObject(ufTub));
	const ufToiletBase = new Mesh(new CylinderGeometry(.24, .22, .45, 12), ceramicMat);
	ufToiletBase.position.set(19.2, 4.725, -4.35);
	const ufToiletTank = new Mesh(new BoxGeometry(.45, .55, .22), ceramicMat);
	ufToiletTank.position.set(19.45, 5.15, -4.35);
	root.add(ufToiletBase, ufToiletTank);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(19.25, 4.95, -4.35), new Vector3(.75, .9, .6)));
	const ufSink = new Mesh(new BoxGeometry(.95, .85, .55), ceramicMat);
	ufSink.position.set(17.2, 4.925, -4.05);
	root.add(ufSink);
	colliders.push(new Box3().setFromObject(ufSink));
	createInteractiveWaterTap("tap-uf-bath", "Upper Washroom Tap", 17.2, 5.42, -3.95, Math.PI);
	const ufMirror = new Mesh(new PlaneGeometry(.85, 1.15), mirrorMat);
	ufMirror.position.set(17.2, 6.35, -3.77);
	ufMirror.rotation.y = Math.PI;
	root.add(ufMirror);
	interactives.push({
		id: "haunted-mirror-uf",
		type: "mirror_spook",
		name: "Tarnished Washroom Mirror",
		position: new Vector3(17.2, 6, -4.15),
		mesh: ufMirror,
		prompt: "Peer into Washroom Mirror [E]"
	});
	const vaultCoffin = new Mesh(new BoxGeometry(1.1, .72, 2.2), darkTeakMat);
	vaultCoffin.position.set(1.5, -2.64, -13.6);
	const vaultCoffinTrim = new Mesh(new BoxGeometry(.85, .06, 1.8), brassMat);
	vaultCoffinTrim.position.set(1.5, -2.26, -13.6);
	root.add(vaultCoffin, vaultCoffinTrim);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(1.5, -2.6, -13.6), new Vector3(1.15, .85, 2.25)));
	const vaultCrate = new Mesh(new BoxGeometry(1.15, .85, 1.15), darkTeakMat);
	vaultCrate.position.set(3.4, -2.575, -9);
	root.add(vaultCrate);
	colliders.push(new Box3().setFromObject(vaultCrate));
	const armouryRack = new Mesh(new BoxGeometry(3.2, 2.2, .55), darkTeakMat);
	armouryRack.position.set(-16.2, 1.1, -19.2);
	root.add(armouryRack);
	for (const sx of [
		-17.1,
		-16.2,
		-15.3
	]) {
		const shield = new Mesh(new CylinderGeometry(.32, .32, .06, 14), brassMat);
		shield.rotation.x = Math.PI / 2;
		shield.position.set(sx, 1.55, -18.88);
		const blade = new Mesh(new BoxGeometry(.06, 1.15, .03), steelMat);
		blade.position.set(sx, .9, -18.88);
		root.add(shield, blade);
	}
	colliders.push(new Box3().setFromObject(armouryRack));
	const armouryChest = new Mesh(new BoxGeometry(1.5, .72, .85), ironMat);
	armouryChest.position.set(-10.8, .36, -18.6);
	root.add(armouryChest);
	colliders.push(new Box3().setFromObject(armouryChest));
	const spiceShelf = new Mesh(new BoxGeometry(2.8, 2.1, .65), darkTeakMat);
	spiceShelf.position.set(16.5, 1.05, -8.8);
	root.add(spiceShelf);
	colliders.push(new Box3().setFromObject(spiceShelf));
	for (const [bx, bz] of [[18.6, -18.4], [17.6, -18.6]]) {
		const barrel = new Mesh(new CylinderGeometry(.4, .44, .98, 12), darkTeakMat);
		barrel.position.set(bx, .49, bz);
		root.add(barrel);
		colliders.push(new Box3().setFromObject(barrel));
	}
	const studyTable = new Mesh(new CylinderGeometry(1.05, .9, .82, 8), darkTeakMat);
	studyTable.position.set(14, 4.91, -14);
	const globeRing = new Mesh(new TorusGeometry(.32, .03, 8, 20), brassMat);
	globeRing.position.set(14, 5.75, -14);
	const globeSphere = new Mesh(new SphereGeometry(.22, 14, 14), new MeshStandardMaterial({
		color: 1981066,
		roughness: .35,
		metalness: .6
	}));
	globeSphere.position.set(14, 5.75, -14);
	root.add(studyTable, globeRing, globeSphere);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(14, 5, -14), new Vector3(2.1, 1.2, 2.1)));
	for (const [sx, sz] of [[11, -19.3], [15, -19.3]]) {
		const studyShelf = new Mesh(new BoxGeometry(2.2, 2.8, .55), darkTeakMat);
		studyShelf.position.set(sx, 5.9, sz);
		root.add(studyShelf);
		colliders.push(new Box3().setFromObject(studyShelf));
	}
	for (const [bx, bz, rot] of [
		[
			-19.2,
			-4,
			Math.PI / 2
		],
		[
			-19.2,
			-1.5,
			Math.PI / 2
		],
		[
			-16,
			-7.2,
			0
		]
	]) {
		const bc = new Mesh(new BoxGeometry(2.1, 2.9, .55), darkTeakMat);
		bc.position.set(bx, 5.95, bz);
		bc.rotation.y = rot;
		root.add(bc);
		colliders.push(new Box3().setFromObject(bc));
	}
	for (const [px, pz] of [
		[-4.2, -11],
		[4.2, -11],
		[-4.2, -17],
		[4.2, -17]
	]) {
		const sPil = new Mesh(new BoxGeometry(.65, 4, .65), stoneMat);
		sPil.position.set(px, 6.5, pz);
		root.add(sPil);
		colliders.push(new Box3().setFromObject(sPil));
	}
	function createGrandfatherClock(x, y, z, rotY = 0) {
		const cg = new Group();
		cg.position.set(x, y, z);
		cg.rotation.y = rotY;
		const cCase = new Mesh(new BoxGeometry(.85, 2.9, .55), darkTeakMat);
		cCase.position.y = 1.45;
		const cFace = new Mesh(new PlaneGeometry(.52, .52), clockFaceMat);
		cFace.position.set(0, 2.32, .28);
		const pPivot = new Group();
		pPivot.position.set(0, 1.8, .15);
		const rod = new Mesh(new CylinderGeometry(.015, .015, .85), brassMat);
		rod.position.y = -.42;
		pPivot.add(rod);
		pendulums.push(pPivot);
		cg.add(cCase, cFace, pPivot);
		root.add(cg);
		colliders.push(new Box3().setFromObject(cCase));
	}
	createGrandfatherClock(18.5, 0, 4.5, -Math.PI / 4);
	createGrandfatherClock(-3.1, 4.5, -6.5, Math.PI / 2);
	const plaquePedestal = new Group();
	plaquePedestal.position.set(3.2, 0, 14);
	const plinth = new Mesh(new BoxGeometry(1.1, 1.1, .8), darkTeakMat);
	plinth.position.y = .55;
	const plaquePlate = new Mesh(new BoxGeometry(1.2, .7, .05), strangeLogoMat);
	plaquePlate.position.set(0, 1.2, 0);
	plaquePlate.rotation.set(-.4, -.2, 0);
	plaquePedestal.add(plinth, plaquePlate);
	root.add(plaquePedestal);
	colliders.push(new Box3().setFromObject(plinth));
	interactives.push({
		id: "strange-creation-plaque",
		type: "diary",
		name: "STRANGE CREATION Memorial Plaque",
		position: new Vector3(3.2, 1.2, 14),
		mesh: plaquePedestal,
		prompt: "Inspect STRANGE CREATION Plaque [E]",
		action: () => {
			gameState.showSubtitle("STRANGE CREATION: Directed by Soham Dnyaneshwar Lokhande (MR STRANGE 1229)", 5e3);
		}
	});
	const carpetMat = new MeshStandardMaterial({
		map: createCarpetTexture(),
		roughness: .85,
		polygonOffset: true,
		polygonOffsetFactor: -1
	});
	for (const [cx, cy, cz, cw, cd] of [
		[
			0,
			.025,
			11,
			5,
			7
		],
		[
			13,
			.025,
			6.8,
			6.5,
			6.5
		],
		[
			13.5,
			.025,
			-3.5,
			6,
			4.8
		],
		[
			12,
			4.525,
			4,
			5.5,
			5.5
		],
		[
			-12,
			4.525,
			4,
			5.5,
			5.5
		],
		[
			-12,
			4.525,
			-4,
			5.5,
			5.5
		]
	]) {
		const carp = new Mesh(new PlaneGeometry(cw, cd), carpetMat);
		carp.rotation.x = -Math.PI / 2;
		carp.position.set(cx, cy, cz);
		root.add(carp);
	}
	const windowMat = new MeshStandardMaterial({
		map: createWindowRainTexture(),
		roughness: .2,
		metalness: .6,
		emissive: 1981066,
		emissiveIntensity: .45
	});
	for (const wz of [7, 12]) {
		const winMesh = new Mesh(new PlaneGeometry(2, 3), windowMat);
		winMesh.position.set(19.78, 2.2, wz);
		winMesh.rotation.y = -Math.PI / 2;
		root.add(winMesh);
		addMoonbeam(17.5, 1.9, wz, -Math.PI / 2);
	}
	const northWin = new Mesh(new PlaneGeometry(3, 3.4), windowMat);
	northWin.position.set(0, 6.4, -19.78);
	root.add(northWin);
	addMoonbeam(0, 5.8, -17.5, 0);
	const tatyaPhotoTex = createTatyaWallPhotoTexture();
	const tatyaEyesTex = createTatyaCloseupEyesTexture();
	const tatyaDaggerTex = createTatyaDaggerPortraitTexture();
	const tatyaArchiveTex = createTatyaVintageArchiveTexture();
	const tatyaShrineTex = createTatyaShrineTexture();
	const annabelleTex = createAnnabelleDollTexture();
	const dollFamTex = createCursedDollFamilyTexture(0);
	const dollTwinsTex = createCursedDollFamilyTexture(1);
	const dollMasterTex = createCursedDollFamilyTexture(2);
	const famTex = createIndianFamilyPhotoTexture(0);
	const wedTex = createIndianFamilyPhotoTexture(1);
	const purvajaTex = createIndianFamilyPhotoTexture(2);
	const ancTex = createAncestorGalleryTexture(0);
	const paintTextures = [
		0,
		1,
		2,
		3,
		4,
		5
	].map((i) => createHauntedPaintingTexture(i));
	function addPastedWallPortrait(x, y, z, rotY, w, h, tex, useBrassFrame = false) {
		const g = new Group();
		g.position.set(x, y, z);
		g.rotation.y = rotY;
		const frame = new Mesh(new BoxGeometry(w + .16, h + .16, .045), useBrassFrame ? brassMat : darkTeakMat);
		const photo = new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({
			map: tex,
			roughness: .42
		}));
		photo.position.z = .025;
		g.add(frame, photo);
		root.add(g);
	}
	addPastedWallPortrait(1.6, 2.3, 16.77, Math.PI, .9, 1.25, tatyaPhotoTex);
	addPastedWallPortrait(-1.6, 2.3, 16.77, Math.PI, .9, 1.25, tatyaEyesTex);
	addPastedWallPortrait(-19.77, 2.3, -13.5, Math.PI / 2, 1.45, 1.08, paintTextures[3], true);
	addPastedWallPortrait(-14.5, 2.3, -19.77, 0, 1.25, 1.55, tatyaArchiveTex);
	addPastedWallPortrait(-8.5, 2.3, -19.77, 0, 1.5, 1.12, paintTextures[2], true);
	addPastedWallPortrait(-2.5, 2.3, -19.77, 0, 1.45, 1.08, famTex, true);
	addPastedWallPortrait(3.5, 2.3, -19.77, 0, 1.5, 1.85, tatyaPhotoTex, true);
	addPastedWallPortrait(9.5, 2.3, -19.77, 0, 1.45, 1.08, wedTex, true);
	addPastedWallPortrait(15.5, 2.3, -19.77, 0, 1.35, 1, paintTextures[0]);
	addPastedWallPortrait(19.77, 2.3, -13.5, -Math.PI / 2, 1.45, 1.08, purvajaTex);
	addPastedWallPortrait(19.77, 2.3, 3.6, -Math.PI / 2, 1.25, 1.55, tatyaDaggerTex);
	addPastedWallPortrait(10, 2.3, 1.73, 0, 1.45, 1.08, paintTextures[1], true);
	addPastedWallPortrait(16, 2.3, 10.27, Math.PI, 1.45, 1.08, paintTextures[0]);
	addPastedWallPortrait(19.77, 2.4, -3.5, -Math.PI / 2, 1.45, 1.08, purvajaTex);
	addPastedWallPortrait(9.2, 2.3, 1.27, Math.PI, 1.4, 1.05, paintTextures[4]);
	addPastedWallPortrait(19.77, 2.3, 15, -Math.PI / 2, 1.3, 1.6, tatyaShrineTex, true);
	addPastedWallPortrait(19.77, 2.3, 12.2, -Math.PI / 2, 1.3, 1, paintTextures[4]);
	addPastedWallPortrait(9, 2.3, 10.73, 0, 1.4, 1.05, paintTextures[5]);
	addPastedWallPortrait(23.77, 2.1, 22, -Math.PI / 2, 1.6, 1.2, paintTextures[3], true);
	addPastedWallPortrait(21.2, 2.1, 17.23, 0, 1.5, 1.12, paintTextures[0]);
	addPastedWallPortrait(-19.77, 2.3, 8.2, Math.PI / 2, 1.45, 1.08, paintTextures[5]);
	addPastedWallPortrait(-19.77, 2.3, 11.2, Math.PI / 2, 1.45, 1.08, paintTextures[1]);
	addPastedWallPortrait(-9, 2.3, 5.23, 0, 1.35, 1, paintTextures[0]);
	addPastedWallPortrait(-9, 2.3, 4.77, Math.PI, 1.4, 1.05, paintTextures[4]);
	addPastedWallPortrait(-20.77, -1.35, -10.5, Math.PI / 2, 1.45, 1.08, paintTextures[2], true);
	addPastedWallPortrait(-5.23, -1.35, -10.5, -Math.PI / 2, 1.45, 1.08, paintTextures[4]);
	addPastedWallPortrait(-10, -1.35, -7.23, Math.PI, 1.35, 1, dollMasterTex);
	addPastedWallPortrait(3.57, 6.3, 0, -Math.PI / 2, 1.15, 1.45, dollFamTex);
	addPastedWallPortrait(-3.57, 6.3, 0, Math.PI / 2, 1.15, 1.45, annabelleTex);
	addPastedWallPortrait(19.77, 6.4, 4, -Math.PI / 2, 1.45, 1.08, famTex, true);
	addPastedWallPortrait(12, 6.4, 7.77, Math.PI, 1.5, 1.12, paintTextures[1]);
	addPastedWallPortrait(8, 6.4, .23, 0, 1.35, 1, paintTextures[0]);
	addPastedWallPortrait(19.77, 6.4, -1.8, -Math.PI / 2, 1.2, 1.5, dollTwinsTex);
	addPastedWallPortrait(8, 6.4, -7.77, 0, 1.45, 1.08, paintTextures[3]);
	addPastedWallPortrait(-19.77, 6.4, 4, Math.PI / 2, 1.45, 1.08, paintTextures[5]);
	addPastedWallPortrait(-12, 6.4, 7.77, Math.PI, 1.45, 1.08, paintTextures[1]);
	addPastedWallPortrait(-19.77, 6.4, -6, Math.PI / 2, 1.3, 1.5, dollMasterTex);
	addPastedWallPortrait(-12, 6.4, -15.77, 0, 1.5, 1.12, paintTextures[2], true);
	addPastedWallPortrait(0, 6.6, -19.77, 0, 1.6, 2, tatyaShrineTex, true);
	addPastedWallPortrait(-4.2, 6.5, -19.77, 0, 1.3, 1.6, ancTex);
	addPastedWallPortrait(4.2, 6.5, -19.77, 0, 1.45, 1.08, paintTextures[4], true);
	addPastedWallPortrait(7.77, 6.5, -10.5, -Math.PI / 2, 1.45, 1.08, paintTextures[0]);
	addPastedWallPortrait(-6.23, 2.3, -10.5, -Math.PI / 2, 1.35, 1, paintTextures[1]);
	addPastedWallPortrait(6.23, 2.3, -10.5, Math.PI / 2, 1.35, 1, paintTextures[5]);
	addPastedWallPortrait(4.77, -1.35, -11.5, -Math.PI / 2, 1.45, 1.08, paintTextures[3], true);
	addPastedWallPortrait(.5, -1.35, -15.77, 0, 1.35, 1.55, tatyaDaggerTex);
	addPastedWallPortrait(19.77, 6.5, -14, -Math.PI / 2, 1.45, 1.75, ancTex, true);
	addPastedWallPortrait(16, 6.5, -8.23, Math.PI, 1.45, 1.08, wedTex, true);
	addPastedWallPortrait(-5.5, 10.9, -11.77, 0, 1.6, 1.85, tatyaEyesTex, true);
	addPastedWallPortrait(-9, 10.8, -11.77, 0, 1.35, 1.6, dollTwinsTex);
	addPastedWallPortrait(5.5, 10.8, -11.77, 0, 1.45, 1.08, paintTextures[3], true);
	addPastedWallPortrait(11.77, 10.6, -9, -Math.PI / 2, 1.4, 1.1, tatyaPhotoTex, true);
	addPastedWallPortrait(2.5, 10.8, 7.77, Math.PI, 1.45, 1.08, paintTextures[4]);
	addPastedWallPortrait(-11.77, 10.6, -4, Math.PI / 2, 1.25, 1.55, annabelleTex);
	function createTableWithDrawer(id, tableName, x, y, z, rotY = 0, itemConfig) {
		const tableGroup = new Group();
		tableGroup.position.set(x, y, z);
		tableGroup.rotation.y = rotY;
		const top = new Mesh(new BoxGeometry(1.5, .08, .9), darkTeakMat);
		top.position.y = .85;
		tableGroup.add(top);
		for (const lx of [-.65, .65]) for (const lz of [-.35, .35]) {
			const leg = new Mesh(new CylinderGeometry(.04, .03, .82, 8), darkTeakMat);
			leg.position.set(lx, .41, lz);
			tableGroup.add(leg);
		}
		const drawerGroup = new Group();
		drawerGroup.position.set(0, .73, 0);
		const drawerFront = new Mesh(new BoxGeometry(.8, .16, .04), darkTeakMat);
		drawerFront.position.set(0, 0, .38);
		const knob = new Mesh(new SphereGeometry(.025, 8, 8), brassMat);
		knob.position.set(0, 0, .41);
		const drawerBottom = new Mesh(new BoxGeometry(.74, .02, .65), darkTeakMat);
		drawerBottom.position.set(0, -.06, .05);
		drawerGroup.add(drawerFront, knob, drawerBottom);
		const frontDirX = Math.sin(rotY);
		const frontDirZ = Math.cos(rotY);
		if (itemConfig) {
			itemConfig.mesh.position.set(0, -.042, .14);
			attachItemGlint(itemConfig.mesh, 16498468, .15);
			drawerGroup.add(itemConfig.mesh);
			interactives.push({
				id: itemConfig.id,
				type: itemConfig.type,
				name: itemConfig.name,
				position: new Vector3(x + frontDirX * .14, y + .7, z + frontDirZ * .14),
				mesh: itemConfig.mesh,
				prompt: `Pick up ${itemConfig.name} [E]`,
				drawerId: id,
				action: () => {
					itemConfig.mesh.visible = false;
				}
			});
		}
		tableGroup.add(drawerGroup);
		root.add(tableGroup);
		const colSizeX = Math.abs(Math.cos(rotY)) * 1.5 + Math.abs(Math.sin(rotY)) * .9;
		const colSizeZ = Math.abs(Math.sin(rotY)) * 1.5 + Math.abs(Math.cos(rotY)) * .9;
		colliders.push(new Box3().setFromCenterAndSize(new Vector3(x, y + .45, z), new Vector3(colSizeX, .9, colSizeZ)));
		interactives.push({
			id: `drawer-${id}`,
			type: "drawer",
			name: `${tableName} Drawer`,
			position: new Vector3(x + frontDirX * .42, y + .73, z + frontDirZ * .42),
			mesh: drawerGroup,
			drawerMesh: drawerGroup,
			drawerId: id,
			prompt: `Open ${tableName} Drawer [E]`
		});
	}
	const rubberRedMat = new MeshStandardMaterial({
		color: 12131356,
		roughness: .55,
		metalness: .08
	});
	const rubberDarkMat = new MeshStandardMaterial({
		color: 1976635,
		roughness: .75,
		metalness: .1
	});
	const copperMat = new MeshStandardMaterial({
		color: 14251782,
		roughness: .25,
		metalness: .9
	});
	const crimsonGemMat = new MeshStandardMaterial({
		color: 15680580,
		emissive: 10033947,
		emissiveIntensity: .5,
		roughness: .18,
		metalness: .3
	});
	const yellowLabelMat = new MeshStandardMaterial({
		color: 16436245,
		roughness: .45
	});
	const oakOarMat = new MeshStandardMaterial({
		color: 8145446,
		roughness: .55,
		metalness: .08
	});
	function buildRealSkeletonKey(mat, bowRadius, shaftLen, addGem = false, teethCount = 3) {
		const g = new Group();
		const bow = new Mesh(new TorusGeometry(bowRadius, bowRadius * .24, 10, 22), mat);
		bow.rotation.x = Math.PI / 2;
		bow.position.set(0, .018, -shaftLen * .35);
		const bowCrossH = new Mesh(new CylinderGeometry(bowRadius * .13, bowRadius * .13, bowRadius * 1.75, 8), mat);
		bowCrossH.rotation.z = Math.PI / 2;
		bowCrossH.position.copy(bow.position);
		const bowCrossV = new Mesh(new CylinderGeometry(bowRadius * .13, bowRadius * .13, bowRadius * 1.75, 8), mat);
		bowCrossV.rotation.x = Math.PI / 2;
		bowCrossV.position.copy(bow.position);
		const collar = new Mesh(new CylinderGeometry(bowRadius * .36, bowRadius * .3, .024, 12), mat);
		collar.rotation.x = Math.PI / 2;
		collar.position.set(0, .018, -shaftLen * .35 + bowRadius + .012);
		const shaft = new Mesh(new CylinderGeometry(.011, .01, shaftLen, 10), mat);
		shaft.rotation.x = Math.PI / 2;
		shaft.position.set(0, .018, collar.position.z + shaftLen * .5);
		const tipPin = new Mesh(new CylinderGeometry(.005, .01, .018, 8), mat);
		tipPin.rotation.x = Math.PI / 2;
		tipPin.position.set(0, .018, shaft.position.z + shaftLen * .5 + .009);
		g.add(bow, bowCrossH, bowCrossV, collar, shaft, tipPin);
		if (addGem) {
			const gem = new Mesh(new OctahedronGeometry(bowRadius * .32, 0), crimsonGemMat);
			gem.position.set(bow.position.x, .022, bow.position.z);
			g.add(gem);
		}
		const bitStartZ = shaft.position.z + shaftLen * .5 - .018;
		const spine = new Mesh(new BoxGeometry(.036, .012, .068), mat);
		spine.position.set(.018, .018, bitStartZ - .032);
		g.add(spine);
		for (let t = 0; t < teethCount; t++) {
			const toothLen = t % 2 === 0 ? .034 : .024;
			const tooth = new Mesh(new BoxGeometry(toothLen, .011, .012), mat);
			tooth.position.set(.036 + toothLen * .45, .018, bitStartZ - .008 - t * .018);
			g.add(tooth);
		}
		return g;
	}
	const brassKeyGroup = buildRealSkeletonKey(brassMat, .05, .19, false, 3);
	const sanctumKeyGroup = buildRealSkeletonKey(ironMat, .056, .21, true, 4);
	const gateKeyGroup = buildRealSkeletonKey(brassMat, .062, .22, false, 4);
	const gateKeyRing = new Mesh(new TorusGeometry(.02, .004, 6, 14), steelMat);
	gateKeyRing.rotation.x = Math.PI / 2;
	gateKeyRing.position.set(-.072, .018, -.077);
	gateKeyGroup.add(gateKeyRing);
	const carKeyGroup = new Group();
	const fobBody = new Mesh(new CylinderGeometry(.044, .044, .018, 12), rubberDarkMat);
	fobBody.position.set(0, .016, -.08);
	const fobBadge = new Mesh(new CylinderGeometry(.022, .022, .021, 10), brassMat);
	fobBadge.position.copy(fobBody.position);
	const keyCollar = new Mesh(new BoxGeometry(.026, .015, .022), steelMat);
	keyCollar.position.set(0, .016, -.032);
	const ckBlade = new Mesh(new BoxGeometry(.018, .008, .135), steelMat);
	ckBlade.position.set(0, .016, .045);
	carKeyGroup.add(fobBody, fobBadge, keyCollar, ckBlade);
	for (let i = 0; i < 5; i++) {
		const serration = new Mesh(new BoxGeometry(.008, .007, .012), steelMat);
		serration.position.set(.01 + i % 2 * .003, .016, -.005 + i * .022);
		carKeyGroup.add(serration);
	}
	const boltCuttersGroup = new Group();
	for (const side of [-1, 1]) {
		const handleRod = new Mesh(new CylinderGeometry(.01, .01, .25, 8), steelMat);
		handleRod.rotation.set(Math.PI / 2, 0, side * .16);
		handleRod.position.set(side * .048, .022, -.05);
		const rubberGrip = new Mesh(new CylinderGeometry(.015, .016, .16, 10), rubberRedMat);
		rubberGrip.rotation.copy(handleRod.rotation);
		rubberGrip.position.set(side * .062, .022, -.115);
		const plate = new Mesh(new BoxGeometry(.028, .012, .085), ironMat);
		plate.rotation.y = -side * .22;
		plate.position.set(side * .024, .022, .085);
		const pivotBolt = new Mesh(new CylinderGeometry(.008, .008, .022, 6), brassMat);
		pivotBolt.position.set(side * .024, .024, .08);
		const jaw = new Mesh(new BoxGeometry(.02, .016, .072), steelMat);
		jaw.rotation.y = side * .34;
		jaw.position.set(side * .014, .022, .145);
		boltCuttersGroup.add(handleRod, rubberGrip, plate, pivotBolt, jaw);
	}
	const jawBridge = new Mesh(new BoxGeometry(.072, .014, .024), ironMat);
	jawBridge.position.set(0, .022, .082);
	boltCuttersGroup.add(jawBridge);
	const crowbarGroup = new Group();
	const cbShaft = new Mesh(new CylinderGeometry(.013, .013, .34, 6), rubberRedMat);
	cbShaft.rotation.x = Math.PI / 2;
	cbShaft.position.set(0, .02, 0);
	const cbChisel = new Mesh(new BoxGeometry(.026, .008, .055), steelMat);
	cbChisel.rotation.x = .22;
	cbChisel.position.set(0, .024, .185);
	const cbBend1 = new Mesh(new CylinderGeometry(.012, .012, .07, 6), steelMat);
	cbBend1.rotation.set(Math.PI / 2, 0, -.65);
	cbBend1.position.set(-.02, .02, -.185);
	const cbBend2 = new Mesh(new CylinderGeometry(.011, .01, .065, 6), steelMat);
	cbBend2.rotation.set(Math.PI / 2, 0, -1.55);
	cbBend2.position.set(-.056, .02, -.195);
	const cbClawL = new Mesh(new BoxGeometry(.01, .009, .032), steelMat);
	cbClawL.rotation.y = -.35;
	cbClawL.position.set(-.084, .02, -.172);
	const cbClawR = new Mesh(new BoxGeometry(.01, .009, .032), steelMat);
	cbClawR.rotation.y = -.35;
	cbClawR.position.set(-.068, .02, -.168);
	crowbarGroup.add(cbShaft, cbChisel, cbBend1, cbBend2, cbClawL, cbClawR);
	const tantricBellGroup = new Group();
	const bellWrapper = new Group();
	bellWrapper.rotation.x = Math.PI / 2.1;
	bellWrapper.position.set(0, .058, .01);
	const tbSkirt = new Mesh(new CylinderGeometry(.034, .068, .06, 18), brassMat);
	tbSkirt.position.y = -.025;
	const tbLip = new Mesh(new TorusGeometry(.068, .008, 8, 20), brassMat);
	tbLip.rotation.x = Math.PI / 2;
	tbLip.position.y = -.055;
	const tbCrown = new Mesh(new CylinderGeometry(.014, .034, .035, 16), brassMat);
	tbCrown.position.y = .02;
	const tbClapper = new Mesh(new SphereGeometry(.014, 10, 10), copperMat);
	tbClapper.position.y = -.056;
	const tbHandle = new Mesh(new CylinderGeometry(.011, .014, .085, 12), brassMat);
	tbHandle.position.y = .075;
	const tbRing = new Mesh(new TorusGeometry(.016, .005, 8, 14), brassMat);
	tbRing.position.y = .125;
	bellWrapper.add(tbSkirt, tbLip, tbCrown, tbClapper, tbHandle, tbRing);
	tantricBellGroup.add(bellWrapper);
	const fuelCanGroup = new Group();
	const canBody = new Mesh(new BoxGeometry(.22, .095, .25), rubberRedMat);
	canBody.position.set(0, .05, 0);
	const canStripe = new Mesh(new BoxGeometry(.224, .025, .09), yellowLabelMat);
	canStripe.position.set(0, .052, .01);
	const canHandleBar = new Mesh(new CylinderGeometry(.011, .011, .11, 8), rubberRedMat);
	canHandleBar.rotation.z = Math.PI / 2;
	canHandleBar.position.set(-.02, .055, -.14);
	const canSpout = new Mesh(new CylinderGeometry(.015, .02, .05, 10), brassMat);
	canSpout.rotation.x = Math.PI / 2.2;
	canSpout.position.set(.068, .062, -.145);
	const canCap = new Mesh(new CylinderGeometry(.021, .021, .014, 12), yellowLabelMat);
	canCap.rotation.x = Math.PI / 2;
	canCap.position.set(.068, .065, -.172);
	fuelCanGroup.add(canBody, canStripe, canHandleBar, canSpout, canCap);
	const carBatteryGroup = new Group();
	const cbCase = new Mesh(new BoxGeometry(.24, .088, .16), rubberDarkMat);
	cbCase.position.set(0, .045, 0);
	const cbLid = new Mesh(new BoxGeometry(.244, .014, .164), new MeshStandardMaterial({
		color: 3359061,
		roughness: .45
	}));
	cbLid.position.set(0, .092, 0);
	const cbLabel = new Mesh(new BoxGeometry(.15, .004, .06), yellowLabelMat);
	cbLabel.position.set(0, .1, .03);
	const posCollar = new Mesh(new CylinderGeometry(.017, .018, .008, 12), rubberRedMat);
	posCollar.position.set(-.078, .102, -.042);
	const posPost = new Mesh(new CylinderGeometry(.01, .011, .018, 10), steelMat);
	posPost.position.set(-.078, .11, -.042);
	const negCollar = new Mesh(new CylinderGeometry(.017, .018, .008, 12), steelMat);
	negCollar.position.set(.078, .102, -.042);
	const negPost = new Mesh(new CylinderGeometry(.01, .011, .018, 10), steelMat);
	negPost.position.set(.078, .11, -.042);
	carBatteryGroup.add(cbCase, cbLid, cbLabel, posCollar, posPost, negCollar, negPost);
	for (let c = -2; c <= 2; c++) {
		const cap = new Mesh(new CylinderGeometry(.011, .011, .008, 8), rubberRedMat);
		cap.position.set(c * .036, .102, -.01);
		carBatteryGroup.add(cap);
	}
	const guaranteedToolPool = [
		{
			id: "key-brass",
			type: "key",
			name: "Old Brass Key",
			mesh: brassKeyGroup
		},
		{
			id: "key-attic",
			type: "key",
			name: "Sanctum Key",
			mesh: sanctumKeyGroup
		},
		{
			id: "cutters-tool",
			type: "cutters",
			name: "Heavy Bolt Cutters",
			mesh: boltCuttersGroup
		},
		{
			id: "key-gate",
			type: "gate_key",
			name: "Heavy Gate Key",
			mesh: gateKeyGroup
		},
		{
			id: "tool-crowbar",
			type: "crowbar",
			name: "Heavy Steel Crowbar",
			mesh: crowbarGroup
		},
		{
			id: "sacred-bell",
			type: "bell",
			name: "Sacred Tantric Bell",
			mesh: tantricBellGroup
		},
		{
			id: "tool-fuel-can",
			type: "fuel_can",
			name: "Fuel Jerrycan",
			mesh: fuelCanGroup
		},
		{
			id: "tool-car-battery",
			type: "car_battery",
			name: "12V Bus Battery",
			mesh: carBatteryGroup
		},
		{
			id: "tool-car-key",
			type: "car_key",
			name: "Bus Ignition Key",
			mesh: carKeyGroup
		}
	];
	for (let i = guaranteedToolPool.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[guaranteedToolPool[i], guaranteedToolPool[j]] = [guaranteedToolPool[j], guaranteedToolPool[i]];
	}
	createTableWithDrawer("kitchen", "Kitchen Table", -11, 0, 14, Math.PI, guaranteedToolPool[0]);
	createTableWithDrawer("living", "Living Room Table", 14, 0, 7, -Math.PI / 2, guaranteedToolPool[1]);
	createTableWithDrawer("storage", "Storage Workbench", -13, 0, -3, 0, guaranteedToolPool[2]);
	createTableWithDrawer("dining", "Grand Dining Buffet", 13, 0, -5, Math.PI / 2, guaranteedToolPool[3]);
	createTableWithDrawer("puja", "Puja Shrine Cabinet", 17.5, 0, 13.5, -Math.PI / 2, guaranteedToolPool[4]);
	createTableWithDrawer("garage", "Garage Tool Bench", 22, 0, 20, -Math.PI / 2, guaranteedToolPool[5]);
	createTableWithDrawer("crypt", "Crypt Supply Chest", -8.5, -3, -10.5, 0, guaranteedToolPool[6]);
	createTableWithDrawer("library", "Library Study Desk", -13, 4.5, -4, 0, guaranteedToolPool[7]);
	createTableWithDrawer("guest", "Guest Nightstand", -12, 4.5, 4, Math.PI / 2, guaranteedToolPool[8]);
	function buildRealFlashlightBattery(scale = 1) {
		const g = new Group();
		const negCap = new Mesh(new CylinderGeometry(.032 * scale, .032 * scale, .01 * scale, 14), steelMat);
		negCap.position.y = .005 * scale;
		const body = new Mesh(new CylinderGeometry(.032 * scale, .032 * scale, .075 * scale, 14), rubberDarkMat);
		body.position.y = .047 * scale;
		const copperTop = new Mesh(new CylinderGeometry(.0325 * scale, .0325 * scale, .035 * scale, 14), copperMat);
		copperTop.position.y = .102 * scale;
		const nub = new Mesh(new CylinderGeometry(.012 * scale, .014 * scale, .012 * scale, 10), steelMat);
		nub.position.y = .125 * scale;
		g.add(negCap, body, copperTop, nub);
		return g;
	}
	const masterBattGroup = buildRealFlashlightBattery(.82);
	masterBattGroup.rotation.x = Math.PI / 2;
	createTableWithDrawer("master", "Master Vanity", 12, 4.5, 1.5, 0, {
		id: "batt-master",
		type: "battery",
		name: "Flashlight Battery",
		mesh: masterBattGroup
	});
	const oarsGroup = new Group();
	oarsGroup.position.set(-14.2, 5.1, -12);
	for (const ox of [-.15, .15]) {
		const oar = new Group();
		const grip = new Mesh(new CylinderGeometry(.02, .024, .2, 10), rubberDarkMat);
		grip.position.y = .62;
		const shaft = new Mesh(new CylinderGeometry(.024, .022, .9, 10), oakOarMat);
		shaft.position.y = .12;
		const collar = new Mesh(new CylinderGeometry(.03, .03, .045, 10), brassMat);
		collar.position.y = .36;
		const blade = new Mesh(new BoxGeometry(.15, .44, .022), oakOarMat);
		blade.position.y = -.52;
		const bladeTip = new Mesh(new CylinderGeometry(.075, .075, .022, 12), oakOarMat);
		bladeTip.rotation.x = Math.PI / 2;
		bladeTip.position.y = -.74;
		oar.add(grip, shaft, collar, blade, bladeTip);
		oar.rotation.z = ox * .6;
		oarsGroup.add(oar);
	}
	attachItemGlint(oarsGroup, 3718648, .3);
	root.add(oarsGroup);
	interactives.push({
		id: "boat-oars-pickup",
		type: "oars",
		name: "Wooden Boat Oars",
		position: new Vector3(-14.2, 5.2, -12),
		mesh: oarsGroup,
		prompt: "Pick up Wooden Boat Oars [E]",
		action: () => {
			oarsGroup.visible = false;
		}
	});
	for (const [bid, bx, by, bz] of [
		[
			"batt-kitchen",
			-14.5,
			1.1,
			11
		],
		[
			"batt-garage",
			22,
			.95,
			25
		],
		[
			"batt-crypt",
			-18.5,
			-2,
			-12.5
		],
		[
			"batt-north",
			2.5,
			.56,
			-16.5
		],
		[
			"batt-servant",
			17.6,
			1.06,
			-18.6
		],
		[
			"batt-attic",
			5,
			9.65,
			4.2
		]
	]) {
		const bg = buildRealFlashlightBattery(1.15);
		bg.position.set(bx, by - .04, bz);
		attachItemGlint(bg, 16436245, .16);
		root.add(bg);
		interactives.push({
			id: bid,
			type: "battery",
			name: "Flashlight Battery",
			position: new Vector3(bx, by, bz),
			mesh: bg,
			prompt: "Pick up Battery [E]",
			action: () => {
				bg.visible = false;
			}
		});
	}
	for (const [did, dx, dy, dz] of [
		[
			"decoy-foyer",
			-3.2,
			.95,
			13.5
		],
		[
			"decoy-secret",
			-10.5,
			4.95,
			-13.5
		],
		[
			"decoy-garage",
			15,
			.95,
			20
		],
		[
			"decoy-vault",
			3.4,
			-2.05,
			-9
		],
		[
			"decoy-attic",
			-4.2,
			9.65,
			-9.8
		]
	]) {
		const dg = new Group();
		dg.position.set(dx, dy - .02, dz);
		const lotaBase = new Mesh(new CylinderGeometry(.065, .05, .025, 14), brassMat);
		lotaBase.position.y = .012;
		const lotaBelly = new Mesh(new SphereGeometry(.1, 14, 12), brassMat);
		lotaBelly.scale.set(1, .85, 1);
		lotaBelly.position.y = .085;
		const lotaNeck = new Mesh(new CylinderGeometry(.055, .062, .045, 14), brassMat);
		lotaNeck.position.y = .165;
		const lotaRim = new Mesh(new TorusGeometry(.062, .011, 8, 16), brassMat);
		lotaRim.rotation.x = Math.PI / 2;
		lotaRim.position.y = .188;
		dg.add(lotaBase, lotaBelly, lotaNeck, lotaRim);
		attachItemGlint(dg, 16347926, .18);
		root.add(dg);
		interactives.push({
			id: did,
			type: "decoy_pickup",
			name: "Brass Decoy Lota (+1 Lure)",
			position: new Vector3(dx, dy, dz),
			mesh: dg,
			prompt: "Pick up Brass Decoy Lota [E]",
			action: () => {
				dg.visible = false;
			}
		});
	}
	const stunMat = new MeshStandardMaterial({
		color: 16096779,
		emissive: 14251782,
		emissiveIntensity: .45,
		roughness: .4
	});
	for (const [sid, sx, sy, sz] of [
		[
			"stun-puja",
			17.8,
			.98,
			15.8
		],
		[
			"stun-study",
			14.3,
			5.4,
			-14.3
		],
		[
			"stun-attic",
			-8.8,
			9.68,
			-6.5
		]
	]) {
		const sg = new Group();
		sg.position.set(sx, sy, sz);
		const bowl = new Mesh(new CylinderGeometry(.14, .09, .1, 12), brassMat);
		const ash = new Mesh(new ConeGeometry(.11, .12, 10), stunMat);
		ash.position.y = .08;
		sg.add(bowl, ash);
		attachItemGlint(sg, 16498468, .22);
		root.add(sg);
		interactives.push({
			id: sid,
			type: "stun_pickup",
			name: "Sacred Vibhuti Pouch (+1 Stun)",
			position: new Vector3(sx, sy, sz),
			mesh: sg,
			prompt: "Collect Sacred Vibhuti Stun Ash [E]",
			action: () => {
				sg.visible = false;
			}
		});
	}
	const sanctumAltar = new Mesh(new BoxGeometry(2.4, 1, 1.4), darkTeakMat);
	sanctumAltar.position.set(0, 5, -17);
	root.add(sanctumAltar);
	colliders.push(new Box3().setFromObject(sanctumAltar));
	const photoFrameGroup = new Group();
	photoFrameGroup.position.set(0, 5.8, -17);
	photoFrameGroup.add(new Mesh(new BoxGeometry(1, 1.25, .08), brassMat));
	const portraitFace = new Mesh(new PlaneGeometry(.85, 1.1), new MeshStandardMaterial({
		map: portraitTex,
		roughness: .4
	}));
	portraitFace.position.z = .05;
	photoFrameGroup.add(portraitFace);
	root.add(photoFrameGroup);
	interactives.push({
		id: "photo-frame-pickup",
		type: "frame",
		name: "Cursed Kalapur Photo Frame",
		position: new Vector3(0, 5.8, -17),
		mesh: photoFrameGroup,
		prompt: "Take Ancestor Photo Frame [E]",
		action: () => {
			photoFrameGroup.visible = false;
		}
	});
	const createDiaryItem = (id, title, x, y, z) => {
		const g = new Group();
		g.position.set(x, y, z);
		g.add(new Mesh(new BoxGeometry(.35, .02, .45), new MeshStandardMaterial({
			color: 14865854,
			roughness: .9
		})));
		root.add(g);
		interactives.push({
			id,
			type: "diary",
			name: title,
			position: new Vector3(x, y, z),
			mesh: g,
			prompt: `Read ${title} [E]`
		});
	};
	createDiaryItem("diary1", "Zamindar's Final Journal", 13, .65, 7);
	createDiaryItem("diary2", "Secret Library Archive", -12, 4.95, -11);
	createDiaryItem("diary3", "Breaker & Curse Warning", .8, 5.55, -17);
	createDiaryItem("diary4", "Attic Dollmaker's Confession", -8.8, 9.65, -7.2);
	createDiaryItem("diary5", "Bone Vault Ledger", 1.5, -2.2, -13.3);
	createDiaryItem("diary6", "Astrologer's Star Chart", 13.5, 5.36, -13.6);
	const hemiLight = new HemisphereLight(2637411, 394245, .42);
	root.add(hemiLight);
	const moonLight = new DirectionalLight(5996472, .55);
	moonLight.position.set(8, 16, 24);
	moonLight.castShadow = true;
	root.add(moonLight);
	function addLantern(x, y, z, color = 16746547, intensity = 1.25, distance = 9.5) {
		const light = new PointLight(color, intensity, distance, 1.6);
		light.position.set(x, y, z);
		light.userData.baseIntensity = intensity;
		root.add(light);
		flickerLights.push(light);
		const diyaMesh = new Mesh(new SphereGeometry(.06, 6, 6), new MeshBasicMaterial({ color }));
		diyaMesh.position.set(x, y, z);
		root.add(diyaMesh);
		return light;
	}
	addLantern(0, 3.2, 10, 16746547, 1.5, 11);
	addLantern(13, 3.2, 10, 16742178, 1.2, 9);
	addLantern(-13, 3, 10, 16737826, .9, 8);
	addLantern(-13, 3, -2, 16733457, .9, 8);
	addLantern(0, 3.1, -14, 16096779, 1.35, 11);
	addLantern(-13, 3.1, -14, 16096779, 1.25, 10);
	addLantern(13.5, 3.1, -14, 16742195, 1.2, 10);
	addLantern(0, 7, 0, 16742195, 1.3, 10);
	addLantern(11, 7, 0, 16737826, 1.1, 9);
	addLantern(17.8, 7.2, -5.8, 9684477, 1, 7);
	addLantern(-11, 7, 0, 6333946, 1, 9);
	addLantern(-12, 6.8, -12, 16096779, 1.1, 8);
	addLantern(0, 6.8, -14, 14427686, 1.75, 12);
	addLantern(14, 7.1, -14, 16096779, 1.35, 11);
	addLantern(-7, 11.4, -4.5, 16096779, 1.35, 11);
	addLantern(4.5, 11.4, -6.5, 15680580, 1.25, 10);
	addLantern(5.5, 11.4, 3.5, 9684477, 1.15, 11);
	for (const [chX, chY, chZ] of [[
		0,
		3.65,
		12.2
	], [
		13.5,
		3.65,
		-3.5
	]]) {
		const ch = new Group();
		ch.position.set(chX, chY, chZ);
		const stem = new Mesh(new CylinderGeometry(.025, .025, .65, 8), brassMat);
		stem.position.y = .32;
		const ring = new Mesh(new TorusGeometry(.45, .03, 8, 18), brassMat);
		ring.rotation.x = Math.PI / 2;
		ch.add(stem, ring);
		for (let k = 0; k < 4; k++) {
			const a = k / 4 * Math.PI * 2;
			const bulb = new Mesh(new SphereGeometry(.055, 6, 6), new MeshBasicMaterial({ color: 16707722 }));
			bulb.position.set(Math.cos(a) * .45, .06, Math.sin(a) * .45);
			ch.add(bulb);
		}
		root.add(ch);
	}
	const clayMat = new MeshStandardMaterial({
		color: 10105874,
		roughness: .85
	});
	const matkaBody = new Mesh(new SphereGeometry(.24, 12, 12), clayMat);
	matkaBody.position.set(-14.6, 1.08, 9.5);
	const matkaNeck = new Mesh(new CylinderGeometry(.11, .14, .1, 10), clayMat);
	matkaNeck.position.set(-14.6, 1.32, 9.5);
	const steelThali = new Mesh(new CylinderGeometry(.22, .2, .03, 16), steelMat);
	steelThali.position.set(-13.8, .97, 9.4);
	const brassHandi = new Mesh(new SphereGeometry(.17, 12, 10), brassMat);
	brassHandi.position.set(-12.2, 1.08, 15);
	root.add(matkaBody, matkaNeck, steelThali, brassHandi);
	const northCarpet = new Mesh(new PlaneGeometry(8.8, 7.6), carpetMat);
	northCarpet.rotation.x = -Math.PI / 2;
	northCarpet.position.set(0, .025, -14);
	root.add(northCarpet);
	const northTable = new Mesh(new BoxGeometry(2.4, .08, 1.2), darkTeakMat);
	northTable.position.set(2.5, .52, -16.5);
	root.add(northTable);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(2.5, .3, -16.5), new Vector3(2.4, .6, 1.2)));
	const northSofa = new Mesh(new BoxGeometry(1.3, .65, 3.2), velvetRedMat);
	northSofa.position.set(17.5, .325, -14.5);
	root.add(northSofa);
	colliders.push(new Box3().setFromObject(northSofa));
	const atticWorktable = new Mesh(new BoxGeometry(2.6, .85, 1.2), darkTeakMat);
	atticWorktable.position.set(-8.8, 9.225, -6.8);
	root.add(atticWorktable);
	colliders.push(new Box3().setFromObject(atticWorktable));
	const atticDisplayTable = new Mesh(new BoxGeometry(2.2, .82, 1.1), darkTeakMat);
	atticDisplayTable.position.set(-4.2, 9.21, -9.8);
	root.add(atticDisplayTable);
	colliders.push(new Box3().setFromObject(atticDisplayTable));
	const seanceTable = new Mesh(new CylinderGeometry(1.1, .85, .82, 14), velvetRedMat);
	seanceTable.position.set(4.5, 9.21, -6.5);
	const seanceCandle = new Mesh(new CylinderGeometry(.05, .06, .24, 8), ceramicMat);
	seanceCandle.position.set(4.5, 9.74, -6.5);
	root.add(seanceTable, seanceCandle);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(4.5, 9.25, -6.5), new Vector3(2.2, .9, 2.2)));
	const atticMirror = new Mesh(new PlaneGeometry(1, 1.35), mirrorMat);
	atticMirror.position.set(11.77, 10.35, -5);
	atticMirror.rotation.y = -Math.PI / 2;
	root.add(atticMirror);
	interactives.push({
		id: "haunted-mirror-attic",
		type: "mirror_spook",
		name: "Antique Seance Mirror",
		position: new Vector3(11.1, 10.2, -5),
		mesh: atticMirror,
		prompt: "Peer into Seance Mirror [E]"
	});
	const atticObsTable = new Mesh(new BoxGeometry(2, .82, 1.1), darkTeakMat);
	atticObsTable.position.set(5, 9.21, 4.2);
	root.add(atticObsTable);
	colliders.push(new Box3().setFromObject(atticObsTable));
	const telescopeGroup = new Group();
	telescopeGroup.position.set(8.8, 8.8, 6.2);
	telescopeGroup.rotation.y = -Math.PI / 4;
	const teleStand = new Mesh(new CylinderGeometry(.05, .35, 1.25, 6), darkTeakMat);
	teleStand.position.y = .625;
	const teleTube = new Mesh(new CylinderGeometry(.08, .14, 1.25, 12), brassMat);
	teleTube.position.y = 1.38;
	teleTube.rotation.x = Math.PI / 3;
	telescopeGroup.add(teleStand, teleTube);
	root.add(telescopeGroup);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(8.8, 9.5, 6.2), new Vector3(.85, 1.5, .85)));
	const brokenChair = new Group();
	brokenChair.position.set(-2.5, 9.05, 1.2);
	brokenChair.rotation.set(.35, .4, 1.1);
	brokenChair.add(new Mesh(new BoxGeometry(.65, .08, .65), darkTeakMat));
	const brokenBack = new Mesh(new BoxGeometry(.65, .75, .08), darkTeakMat);
	brokenBack.position.set(0, .4, -.28);
	brokenChair.add(brokenBack);
	root.add(brokenChair);
	for (const [cx, cy, cz, sx, sy, sz] of [
		[
			-10.6,
			8.8,
			4,
			1.2,
			.75,
			.85
		],
		[
			10.2,
			8.8,
			3.2,
			1.3,
			.85,
			.9
		],
		[
			4.5,
			8.8,
			-10.5,
			1.4,
			.8,
			.9
		]
	]) {
		const trunk = new Mesh(new BoxGeometry(sx, sy, sz), darkTeakMat);
		trunk.position.set(cx, cy + sy / 2, cz);
		root.add(trunk);
		colliders.push(new Box3().setFromObject(trunk));
	}
	const contactShadowMat = new MeshBasicMaterial({
		map: createContactShadowTexture$1(),
		transparent: true,
		opacity: .52,
		depthWrite: false
	});
	for (const [shX, shY, shZ, shW, shD] of [
		[
			18,
			.02,
			24,
			3.3,
			8.1
		],
		[
			13.5,
			.03,
			-3.5,
			4.8,
			2.5
		],
		[
			13,
			.03,
			8.6,
			4.2,
			2
		],
		[
			17.5,
			.03,
			15.8,
			2.6,
			1.6
		],
		[
			12,
			4.53,
			4,
			3.2,
			4
		],
		[
			-12,
			4.53,
			3.5,
			3.2,
			4
		]
	]) {
		const sh = new Mesh(new PlaneGeometry(shW, shD), contactShadowMat);
		sh.rotation.x = -Math.PI / 2;
		sh.position.set(shX, shY, shZ);
		root.add(sh);
	}
	const cobwebMat = new MeshBasicMaterial({
		map: createCobwebTexture(),
		transparent: true,
		opacity: .65,
		side: 2,
		depthWrite: false
	});
	for (const [wx, wy, wz, ry] of [
		[
			-5.7,
			3.6,
			16.4,
			Math.PI * .25
		],
		[
			5.7,
			3.6,
			16.4,
			-Math.PI * .25
		],
		[
			-11.2,
			11.4,
			-11.2,
			Math.PI * .25
		],
		[
			11.2,
			11.4,
			-11.2,
			-Math.PI * .25
		],
		[
			-19.5,
			-.9,
			-7.6,
			Math.PI * .25
		]
	]) {
		const web = new Mesh(new PlaneGeometry(1.5, 1.5), cobwebMat);
		web.position.set(wx, wy, wz);
		web.rotation.y = ry;
		root.add(web);
	}
	function addDirectionalPlaque(x, y, z, rotY, title, subtitle, accentHex = "#fbbf24") {
		const plaque = new Mesh(new PlaneGeometry(2.3, .72), new MeshBasicMaterial({ map: createFloorSignTexture(title, subtitle, accentHex) }));
		plaque.position.set(x, y, z);
		plaque.rotation.y = rotY;
		root.add(plaque);
	}
	addDirectionalPlaque(0, 3.35, -7.76, 0, "NORTH TROPHY HALL ▲", "DINING LOOP • HIDE & SUPPLIES", "#fbbf24");
	addDirectionalPlaque(0, 3.65, 16.76, Math.PI, "COURTYARD EXIT DOOR ▼", "PLACE ANCESTOR PHOTO FRAME", "#34d399");
	addDirectionalPlaque(15, 3.35, 16.76, Math.PI, "EAST GARAGE ▼", "RED MUMBAI BUS • FUEL & BATTERY", "#ef4444");
	addDirectionalPlaque(-3.55, 7.4, 6.6, Math.PI / 2, "FLOOR 3: ATTIC LOFT ▲", "DOLL WORKSHOP • STUN ASH & LORE", "#f87171");
	addDirectionalPlaque(0, 7.6, -7.76, 0, "MYSTIC SANCTUM ▲", "ANCESTOR PHOTO FRAME ALTAR", "#ef4444");
	const rockingChair = new Group();
	rockingChair.position.set(17.5, 0, 7.5);
	rockingChair.rotation.y = -Math.PI / 3;
	const seat = new Mesh(new BoxGeometry(.85, .08, .85), darkTeakMat);
	seat.position.y = .55;
	const backrest = new Mesh(new BoxGeometry(.85, .95, .08), darkTeakMat);
	backrest.position.set(0, 1.02, -.38);
	rockingChair.add(seat, backrest);
	root.add(rockingChair);
	colliders.push(new Box3().setFromCenterAndSize(new Vector3(17.5, .6, 7.5), new Vector3(1.2, 1.2, 1.2)));
	const ghostWaypoints = [
		new Vector3(0, 4.5, -14),
		new Vector3(-12, 4.5, -12),
		new Vector3(0, 4.5, -14),
		new Vector3(6, 4.5, -14),
		new Vector3(10, 4.5, -14),
		new Vector3(14, 4.5, -17),
		new Vector3(12, 4.5, -10.5),
		new Vector3(12, 4.5, -5.5),
		new Vector3(17.2, 4.5, -5.8),
		new Vector3(12, 4.5, 4.5),
		new Vector3(3.8, 4.5, 0),
		new Vector3(0, 4.5, 2),
		new Vector3(-3.8, 4.5, 6.5),
		new Vector3(-6, 4.5, 6.8),
		new Vector3(-6, 8.8, .5),
		new Vector3(-5, 8.8, -7),
		new Vector3(1.5, 8.8, -7),
		new Vector3(4.5, 8.8, -4),
		new Vector3(4.5, 8.8, 1.5),
		new Vector3(1.5, 8.8, 4),
		new Vector3(-6, 8.8, .5),
		new Vector3(-6, 4.5, 6.8),
		new Vector3(-3.8, 4.5, 6.5),
		new Vector3(-12, 4.5, 3.5),
		new Vector3(-12, 4.5, -4),
		new Vector3(-3.8, 4.5, -1.5),
		new Vector3(0, 4.5, -2),
		new Vector3(0, 2.25, 3),
		new Vector3(0, 0, 7.5),
		new Vector3(0, 0, -5),
		new Vector3(0, 0, -14),
		new Vector3(-8.5, 0, -14),
		new Vector3(-13, 0, -14),
		new Vector3(-8.5, 0, -14),
		new Vector3(0, 0, -14),
		new Vector3(8.5, 0, -14),
		new Vector3(13, 0, -14),
		new Vector3(7.8, 0, -11.5),
		new Vector3(7.8, 0, -5),
		new Vector3(13.5, 0, -3.5),
		new Vector3(13.5, 0, 6),
		new Vector3(5, 0, 7.5),
		new Vector3(4.8, 0, 13.8),
		new Vector3(0, 0, 13.5),
		new Vector3(-5.5, 0, 8),
		new Vector3(-13, 0, 11),
		new Vector3(-13, 0, 5),
		new Vector3(-13, 0, -2),
		new Vector3(-17.2, -.3, -1),
		new Vector3(-17.2, -3, -7.2),
		new Vector3(-12, -3, -12),
		new Vector3(-6.5, -3, -11.2),
		new Vector3(.5, -3, -11.2),
		new Vector3(-6.5, -3, -11.2),
		new Vector3(-17.2, -3, -7.2),
		new Vector3(-17.2, -.3, -1),
		new Vector3(-13, 0, -2),
		new Vector3(-5.5, 0, 7.5),
		new Vector3(0, 0, 7.5),
		new Vector3(0, 2.25, 3),
		new Vector3(0, 4.5, -2),
		new Vector3(0, 4.5, -9)
	];
	const colliderBuckets = {
		crypt: [],
		ground: [],
		upper: [],
		attic: []
	};
	for (const box of colliders) {
		if (box.min.y <= 1.8) colliderBuckets.crypt.push(box);
		if (box.max.y >= -1.8 && box.min.y <= 5.2) colliderBuckets.ground.push(box);
		if (box.max.y >= 2 && box.min.y <= 9.6) colliderBuckets.upper.push(box);
		if (box.max.y >= 6) colliderBuckets.attic.push(box);
	}
	const dynamicObjs = /* @__PURE__ */ new Set();
	const markDynamicChain = (obj) => {
		let cur = obj;
		while (cur && cur !== root) {
			dynamicObjs.add(cur);
			cur = cur.parent;
		}
	};
	for (const item of interactives) {
		markDynamicChain(item.mesh);
		markDynamicChain(item.drawerMesh);
		markDynamicChain(item.waterStreamMesh);
	}
	for (const p of pendulums) markDynamicChain(p);
	for (const ws of waterStreams) markDynamicChain(ws);
	for (const gr of glintRings) markDynamicChain(gr);
	for (const ch of carHeadlights) markDynamicChain(ch);
	for (const cb of carHeadlightBulbs) markDynamicChain(cb);
	markDynamicChain(rockingChair);
	markDynamicChain(gateChainMesh);
	markDynamicChain(gatePadlockMesh);
	markDynamicChain(placedFrameMesh);
	markDynamicChain(frameMountMesh);
	markDynamicChain(breakerLedMesh);
	markDynamicChain(secretBookcaseGroup);
	markDynamicChain(mandalaMesh);
	markDynamicChain(exitDoorMesh);
	root.updateMatrixWorld(true);
	root.traverse((obj) => {
		if (obj !== root && !dynamicObjs.has(obj)) {
			obj.updateMatrix();
			obj.matrixAutoUpdate = false;
		}
	});
	return {
		root,
		colliders,
		colliderBuckets,
		interactives,
		exitDoorMesh,
		frameMountMesh,
		placedFrameMesh,
		flickerLights,
		ghostWaypoints,
		rockingChair,
		gateChainMesh,
		gatePadlockMesh,
		pendulums,
		waterStreams,
		carHeadlights,
		carHeadlightBulbs,
		breakerLedMesh,
		secretBookcaseMesh: secretBookcaseGroup,
		mandalaMesh,
		glintRings,
		hemiLight,
		moonLight
	};
}
// src/game/player.ts
var PlayerController = class {
	constructor(camera, domElement) {
		this.position = new Vector3(0, 1.6, 12);
		this.velocity = new Vector3();
		this.yaw = 0;
		this.pitch = 0;
		this.targetYaw = 0;
		this.targetPitch = 0;
		this.walkSpeed = 3.25;
		this.sprintSpeed = 5.15;
		this.crouchSpeed = 1.75;
		this.touchMove = {
			x: 0,
			z: 0
		};
		this.touchLook = {
			x: 0,
			y: 0
		};
		this.feetY = 0;
		this.verticalVelocity = 0;
		this.isGrounded = true;
		this.currentEyeHeight = 1.6;
		this.keys = {};
		this.isLocked = false;
		this.isMoving = false;
		this.footstepTimer = 0;
		this.headbobTimer = 0;
		this.currentInteractive = null;
		this.raycaster = new Raycaster();
		this.tmpMoveVec = new Vector3();
		this.tmpUpVec = new Vector3(0, 1, 0);
		this.tmpBoxX = new Box3();
		this.tmpBoxZ = new Box3();
		this.tmpBoxMin = new Vector3();
		this.tmpBoxMax = new Vector3();
		this.tmpScreenCenter = new Vector2(0, 0);
		this.tmpToObj = new Vector3();
		this.tmpLookDir = new Vector3();
		this.camera = camera;
		this.domElement = domElement;
		this.camera.rotation.order = "YXZ";
		this.camera.position.copy(this.position);
		const isMobile = typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024);
		this.flashlight = new SpotLight(16775917, 5.5, 34, Math.PI / 5, .35, 1.2);
		this.flashlight.castShadow = true;
		this.flashlight.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
		this.flashlight.shadow.bias = -8e-4;
		this.flashlightTarget = new Object3D();
		this.flashlight.target = this.flashlightTarget;
		this.flashlightBulb = new PointLight(16771270, .85, 10, 1.5);
		this.flashlightBulb.position.set(0, 0, -1.8);
		this.camera.add(this.flashlight);
		this.camera.add(this.flashlightTarget);
		this.camera.add(this.flashlightBulb);
		this.flashlightTarget.position.set(0, 0, -6);
		this.heldFrameMesh = new Group();
		const frameBorder = new Mesh(new BoxGeometry(.35, .45, .03), new MeshStandardMaterial({
			color: 11898427,
			roughness: .4,
			metalness: .8
		}));
		const portraitTex = createKalapurPortraitTexture();
		const portraitPhoto = new Mesh(new PlaneGeometry(.3, .4), new MeshStandardMaterial({
			map: portraitTex,
			roughness: .5
		}));
		portraitPhoto.position.z = .016;
		this.heldFrameMesh.add(frameBorder, portraitPhoto);
		this.heldFrameMesh.position.set(.32, -.28, -.55);
		this.heldFrameMesh.rotation.set(-.25, -.3, .1);
		this.heldFrameMesh.visible = false;
		this.camera.add(this.heldFrameMesh);
		this.setupListeners(domElement);
		gameState.onTouchInteract = () => {
			this.handleInteraction();
		};
		gameState.onTouchFlashlight = () => {
			this.toggleFlashlight();
		};
		gameState.onTouchUseBattery = () => {
			this.reloadBattery();
		};
		gameState.onTouchThrowDecoy = () => {
			this.throwDecoy();
		};
		gameState.onTouchStun = () => {
			this.useStunFlash();
		};
		gameState.onTouchJump = () => {
			this.jump();
		};
	}
	jump() {
		if (gameState.isHiding !== null || !this.isGrounded || gameState.isDayTransitioning || gameState.isGameOver || gameState.isVictory) return;
		if (gameState.isCrouching) {
			gameState.isCrouching = false;
			gameState.notify();
		}
		this.verticalVelocity = 6.35;
		this.isGrounded = false;
		soundManager.playJumpSound();
	}
	throwDecoy() {
		if (gameState.isHiding !== null) {
			gameState.showSubtitle("Step out of hiding before throwing a Decoy Lota!");
			return;
		}
		if (gameState.decoys <= 0) {
			gameState.showSubtitle("No Brass Decoy Lotas left! Search Foyer, Garage, or Secret Passage.");
			return;
		}
		gameState.decoys -= 1;
		this.camera.getWorldDirection(this.tmpLookDir);
		const origin = this.camera.position;
		window.dispatchEvent(new CustomEvent("kalapur:throwDecoy", { detail: {
			origin: [
				origin.x + this.tmpLookDir.x * .4,
				origin.y - .1,
				origin.z + this.tmpLookDir.z * .4
			],
			dir: [
				this.tmpLookDir.x,
				this.tmpLookDir.y,
				this.tmpLookDir.z
			]
		} }));
		gameState.showSubtitle(`Threw Brass Decoy Lota! (${gameState.decoys} left)`);
		gameState.notify();
	}
	useStunFlash() {
		if (gameState.isHiding !== null) {
			gameState.showSubtitle("Step out of hiding before scattering Sacred Vibhuti!");
			return;
		}
		if (gameState.stunCooldown > 0) return;
		if (gameState.stunCharges <= 0) {
			gameState.showSubtitle("No Sacred Vibhuti pouches left! Find more in Puja Shrine or 3F Attic.");
			return;
		}
		gameState.stunCharges -= 1;
		gameState.stunCooldown = 2.5;
		soundManager.playStunBlast();
		window.dispatchEvent(new CustomEvent("kalapur:stunBlast", { detail: { origin: [
			this.position.x,
			this.position.y,
			this.position.z
		] } }));
		gameState.notify();
	}
	reloadBattery() {
		if (gameState.useSpareBattery()) {
			this.flashlight.visible = true;
			this.flashlightBulb.visible = true;
			soundManager.playFlashlightClick(true);
			soundManager.playItemPickup();
			gameState.showSubtitle(`Battery replaced! (${gameState.batteries} spare remaining)`);
		} else if (gameState.batteries <= 0) gameState.showSubtitle("No spare batteries left! Search drawers and tables.");
		else gameState.showSubtitle("Flashlight battery is already full.");
	}
	setupListeners(domElement) {
		this.onKeyDownHandler = (e) => {
			this.keys[e.code] = true;
			if (e.code === "KeyF") this.toggleFlashlight();
			if (e.code === "KeyR") this.reloadBattery();
			if (e.code === "KeyQ") this.throwDecoy();
			if (e.code === "KeyG" && !e.repeat) this.useStunFlash();
			if (e.code === "Tab") {
				e.preventDefault();
				gameState.showBlueprintMap = !gameState.showBlueprintMap;
				gameState.notify();
			}
			if (e.code === "KeyC") {
				gameState.isCrouching = !gameState.isCrouching;
				gameState.notify();
			}
			if (e.code === "KeyE") this.handleInteraction();
			if (e.code === "Space" && !e.repeat) {
				e.preventDefault();
				this.jump();
			}
		};
		this.onKeyUpHandler = (e) => {
			this.keys[e.code] = false;
		};
		this.onDomClickHandler = () => {
			if (!this.isLocked && gameState.isHiding === null && !gameState.isTouchDevice) domElement.requestPointerLock?.();
		};
		this.onPointerLockChangeHandler = () => {
			this.isLocked = document.pointerLockElement === domElement;
		};
		this.onMouseMoveHandler = (e) => {
			if (!this.isLocked && gameState.isHiding === null) return;
			const sens = .0021 * (gameState.settings.mouseSensitivity || .85);
			const dx = Math.max(-160, Math.min(160, e.movementX));
			const dy = Math.max(-160, Math.min(160, e.movementY));
			this.targetYaw -= dx * sens;
			this.targetPitch -= dy * sens;
			this.targetPitch = Math.max(-Math.PI / 2.35, Math.min(Math.PI / 2.35, this.targetPitch));
			if (gameState.isHiding) {
				this.targetYaw = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.targetYaw));
				this.targetPitch = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, this.targetPitch));
			}
		};
		this.onDomContextMenuHandler = (e) => {
			e.preventDefault();
			this.toggleFlashlight();
		};
		window.addEventListener("keydown", this.onKeyDownHandler);
		window.addEventListener("keyup", this.onKeyUpHandler);
		window.addEventListener("mousemove", this.onMouseMoveHandler);
		document.addEventListener("pointerlockchange", this.onPointerLockChangeHandler);
		domElement.addEventListener("click", this.onDomClickHandler);
		domElement.addEventListener("contextmenu", this.onDomContextMenuHandler);
	}
	dispose() {
		window.removeEventListener("keydown", this.onKeyDownHandler);
		window.removeEventListener("keyup", this.onKeyUpHandler);
		window.removeEventListener("mousemove", this.onMouseMoveHandler);
		document.removeEventListener("pointerlockchange", this.onPointerLockChangeHandler);
		this.domElement.removeEventListener("click", this.onDomClickHandler);
		this.domElement.removeEventListener("contextmenu", this.onDomContextMenuHandler);
	}
	toggleFlashlight() {
		if (gameState.flashlightBattery <= 0) {
			soundManager.playFlashlightClick(false);
			gameState.showSubtitle("Flashlight battery is dead!");
			return;
		}
		gameState.flashlightOn = !gameState.flashlightOn;
		this.flashlight.visible = gameState.flashlightOn;
		this.flashlightBulb.visible = gameState.flashlightOn;
		soundManager.playFlashlightClick(gameState.flashlightOn);
		gameState.notify();
	}
	update(delta, colliders, interactives) {
		if (gameState.stunCooldown > 0) gameState.stunCooldown = Math.max(0, gameState.stunCooldown - delta);
		if (gameState.flashlightOn && gameState.flashlightBattery > 0) {
			gameState.flashlightBattery = Math.max(0, gameState.flashlightBattery - delta * .4);
			if (gameState.flashlightBattery <= 0) {
				gameState.flashlightOn = false;
				this.flashlight.visible = false;
				this.flashlightBulb.visible = false;
				gameState.showSubtitle("Flashlight died! Find spare batteries.");
			}
			if (gameState.ghostDistance < 7 || gameState.ghostState === "chase") {
				const proximityRatio = Math.max(0, 1 - gameState.ghostDistance / 7);
				if (Math.random() < .25 + proximityRatio * .4) {
					this.flashlight.intensity = Math.random() < .25 ? .25 : 1.8 + Math.random() * 2.8;
					this.flashlightBulb.intensity = Math.random() < .25 ? .15 : .55;
				} else {
					this.flashlight.intensity = 6;
					this.flashlightBulb.intensity = 1.25;
				}
			} else if (gameState.flashlightBattery < 15) {
				this.flashlight.intensity = Math.random() > .3 ? 4.6 : 1;
				this.flashlightBulb.intensity = Math.random() > .3 ? 1.05 : .35;
			} else {
				this.flashlight.intensity = 6;
				this.flashlightBulb.intensity = 1.25;
			}
		}
		this.heldFrameMesh.visible = gameState.hasPhotoFrame && !gameState.framePlacedOnDoor && gameState.isHiding === null;
		const rawLookX = this.touchLook.x + gameState.touchLook.x;
		const rawLookY = this.touchLook.y + gameState.touchLook.y;
		if (rawLookX !== 0 || rawLookY !== 0) {
			const lookX = Math.max(-180, Math.min(180, rawLookX));
			const lookY = Math.max(-180, Math.min(180, rawLookY));
			const touchSens = .0032 * (gameState.settings.mouseSensitivity || .85);
			this.targetYaw -= lookX * touchSens;
			this.targetPitch -= lookY * touchSens;
			this.targetPitch = Math.max(-Math.PI / 2.35, Math.min(Math.PI / 2.35, this.targetPitch));
			if (gameState.isHiding !== null) {
				this.targetYaw = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, this.targetYaw));
				this.targetPitch = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, this.targetPitch));
			}
		}
		this.touchLook.x = 0;
		this.touchLook.y = 0;
		gameState.touchLook.x = 0;
		gameState.touchLook.y = 0;
		this.yaw = MathUtils.damp(this.yaw, this.targetYaw, 16.5, delta);
		this.pitch = MathUtils.damp(this.pitch, this.targetPitch, 16.5, delta);
		if (Math.abs(this.targetYaw - this.yaw) < 5e-5) this.yaw = this.targetYaw;
		if (Math.abs(this.targetPitch - this.pitch) < 5e-5) this.pitch = this.targetPitch;
		if (gameState.isHiding !== null) {
			this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
			this.checkInteractives(interactives);
			return;
		}
		if ((this.keys["ShiftLeft"] || this.keys["ShiftRight"] || gameState.touchSprint) && !gameState.isCrouching && gameState.stamina > 5) {
			gameState.isSprinting = true;
			gameState.stamina = Math.max(0, gameState.stamina - delta * 24);
		} else {
			gameState.isSprinting = false;
			if (gameState.stamina <= 5) gameState.touchSprint = false;
			gameState.stamina = Math.min(100, gameState.stamina + delta * 12);
		}
		const keyX = (this.keys["KeyD"] ? 1 : 0) - (this.keys["KeyA"] ? 1 : 0);
		const keyZ = (this.keys["KeyS"] ? 1 : 0) - (this.keys["KeyW"] ? 1 : 0);
		let rawTouchX = this.touchMove.x + gameState.touchMove.x;
		let rawTouchZ = this.touchMove.z + gameState.touchMove.z;
		const touchMag = Math.hypot(rawTouchX, rawTouchZ);
		if (touchMag > .08) {
			const scaledMag = Math.min(1, (touchMag - .08) / .92);
			rawTouchX = rawTouchX / touchMag * scaledMag;
			rawTouchZ = rawTouchZ / touchMag * scaledMag;
		} else {
			rawTouchX = 0;
			rawTouchZ = 0;
		}
		const moveX = keyX + rawTouchX;
		const moveZ = keyZ + rawTouchZ;
		const inputLen = Math.hypot(moveX, moveZ);
		const isMoving = inputLen > .05;
		this.isMoving = isMoving;
		const moveSens = Math.max(.5, Math.min(1.8, gameState.settings.movementSensitivity ?? 1));
		let targetSpeed = this.walkSpeed * moveSens;
		if (gameState.isSprinting) targetSpeed = this.sprintSpeed * moveSens;
		if (gameState.isCrouching) targetSpeed = this.crouchSpeed * moveSens;
		const speedFactor = Math.min(1, inputLen);
		this.tmpMoveVec.set(moveX, 0, moveZ);
		if (this.tmpMoveVec.lengthSq() > 0) {
			this.tmpMoveVec.normalize();
			this.tmpMoveVec.applyAxisAngle(this.tmpUpVec, this.yaw);
		}
		const targetVelX = this.tmpMoveVec.x * targetSpeed * speedFactor;
		const targetVelZ = this.tmpMoveVec.z * targetSpeed * speedFactor;
		if (isMoving) {
			this.velocity.x = MathUtils.damp(this.velocity.x, targetVelX, 26, delta);
			this.velocity.z = MathUtils.damp(this.velocity.z, targetVelZ, 26, delta);
		} else {
			this.velocity.x = MathUtils.damp(this.velocity.x, 0, 55, delta);
			this.velocity.z = MathUtils.damp(this.velocity.z, 0, 55, delta);
			if (Math.abs(this.velocity.x) < .05) this.velocity.x = 0;
			if (Math.abs(this.velocity.z) < .05) this.velocity.z = 0;
		}
		const nextX = this.position.x + this.velocity.x * delta;
		const nextZ = this.position.z + this.velocity.z * delta;
		const playerRadius = .28;
		const playerKneeY = this.feetY + .32;
		const playerHeadY = this.feetY + (gameState.isCrouching ? .95 : 1.7);
		this.tmpBoxMin.set(nextX - playerRadius, playerKneeY, this.position.z - playerRadius);
		this.tmpBoxMax.set(nextX + playerRadius, playerHeadY, this.position.z + playerRadius);
		this.tmpBoxX.set(this.tmpBoxMin, this.tmpBoxMax);
		this.tmpBoxMin.set(this.position.x - playerRadius, playerKneeY, nextZ - playerRadius);
		this.tmpBoxMax.set(this.position.x + playerRadius, playerHeadY, nextZ + playerRadius);
		this.tmpBoxZ.set(this.tmpBoxMin, this.tmpBoxMax);
		let collideX = false;
		let collideZ = false;
		for (const box of colliders) {
			if (box.max.y <= playerKneeY || box.min.y >= playerHeadY) continue;
			if (box.intersectsBox(this.tmpBoxX)) collideX = true;
			if (box.intersectsBox(this.tmpBoxZ)) collideZ = true;
		}
		for (const item of interactives) if ((item.type === "door" || item.type === "secret_bookcase") && !item.isOpen && item.colliderBox) {
			const box = item.colliderBox;
			if (box.max.y <= playerKneeY || box.min.y >= playerHeadY) continue;
			if (box.intersectsBox(this.tmpBoxX)) collideX = true;
			if (box.intersectsBox(this.tmpBoxZ)) collideZ = true;
		}
		if (!collideX) this.position.x = nextX;
		if (!collideZ) this.position.z = nextZ;
		let supportY = getMansionFloorHeight(this.position.x, this.position.z, this.feetY);
		for (const box of colliders) if (box.min.x <= this.position.x + .24 && box.max.x >= this.position.x - .24 && box.min.z <= this.position.z + .24 && box.max.z >= this.position.z - .24 && box.max.y <= this.feetY + .24 && box.max.y >= supportY && box.max.y - supportY <= 1.55) supportY = box.max.y;
		this.verticalVelocity -= 18.5 * delta;
		this.feetY += this.verticalVelocity * delta;
		if (this.feetY < -.45 && this.feetY > -1.98 && this.position.z < -6.8) {
			this.feetY = -1.98;
			if (this.verticalVelocity > 0) this.verticalVelocity = 0;
		}
		if (this.feetY <= supportY) {
			if (!this.isGrounded && this.verticalVelocity < -3.2) {
				const landSurface = supportY < -.5 ? "water" : supportY < 1.5 && (Math.abs(this.position.x) < 6 || this.position.z > 16.5 || this.position.z < -8 || this.position.x < -5.8) ? "stone" : "wood";
				soundManager.playLandSound(landSurface);
			}
			this.feetY = supportY;
			this.verticalVelocity = 0;
			this.isGrounded = true;
		} else if (this.feetY > supportY + .08) this.isGrounded = false;
		const targetEyeOffset = gameState.isCrouching ? .9 : 1.6;
		this.currentEyeHeight = MathUtils.damp(this.currentEyeHeight, targetEyeOffset, 22, delta);
		this.position.y = this.feetY + this.currentEyeHeight;
		gameState.checkpointPos[0] = this.position.x;
		gameState.checkpointPos[1] = this.position.y;
		gameState.checkpointPos[2] = this.position.z;
		gameState.checkpointRot = this.yaw;
		const nowSec = performance.now() * .001;
		if (isMoving && this.isGrounded) {
			const bobFreq = gameState.isSprinting ? 12 : gameState.isCrouching ? 6.5 : 9;
			this.headbobTimer += delta * bobFreq;
			const bobY = gameState.settings.cameraHeadBob ? Math.sin(this.headbobTimer) * (gameState.isSprinting ? .028 : .015) : 0;
			this.camera.position.set(this.position.x, this.position.y + bobY, this.position.z);
			this.footstepTimer += delta;
			const stepDelay = gameState.isSprinting ? .31 : gameState.isCrouching ? .62 : .47;
			if (this.footstepTimer > stepDelay) {
				this.footstepTimer = 0;
				const surface = supportY < -.5 ? "water" : supportY < 1.5 && (Math.abs(this.position.x) < 6 || this.position.z > 16.5 || this.position.z < -8 || this.position.x < -5.8) ? "stone" : "wood";
				soundManager.playFootstep(gameState.isSprinting, 0, surface);
			}
		} else this.camera.position.set(this.position.x, this.position.y, this.position.z);
		let targetFov = 74;
		if (gameState.isSprinting && isMoving) targetFov = 76;
		else if (gameState.isCrouching) targetFov = 72;
		const nextFov = MathUtils.damp(this.camera.fov, targetFov, 14, delta);
		if (Math.abs(nextFov - this.camera.fov) > .02) {
			this.camera.fov = nextFov;
			this.camera.updateProjectionMatrix();
		}
		this.flashlightTarget.position.x = MathUtils.damp(this.flashlightTarget.position.x, 0, 42, delta);
		this.flashlightTarget.position.y = MathUtils.damp(this.flashlightTarget.position.y, 0, 42, delta);
		this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
		if (this.heldFrameMesh.visible) {
			const swayTime = nowSec * 1.5;
			this.heldFrameMesh.position.y = -.28 + Math.sin(swayTime * 2) * .008;
			this.heldFrameMesh.rotation.z = .08;
		}
		this.checkInteractives(interactives);
	}
	checkInteractives(interactives) {
		this.camera.getWorldDirection(this.tmpLookDir);
		let closest = null;
		let closestScore = 3;
		const camX = this.camera.position.x;
		const camY = this.camera.position.y;
		const camZ = this.camera.position.z;
		for (const item of interactives) {
			if (item.collected) continue;
			if (item.type !== "drawer" && item.drawerId && !gameState.drawersOpen[item.drawerId]) continue;
			if (Math.abs(item.position.y - camY) > 3.2) continue;
			if (item.drawerId) item.mesh.getWorldPosition(item.position);
			const dx = item.position.x - camX;
			const dy = item.position.y - camY;
			const dz = item.position.z - camZ;
			const distSq = dx * dx + dy * dy + dz * dz;
			if (distSq < 9) {
				const dist = Math.sqrt(distSq);
				if (dist > 1e-4) {
					this.tmpToObj.set(dx / dist, dy / dist, dz / dist);
					if (this.tmpLookDir.dot(this.tmpToObj) > .66) {
						const effectiveScore = item.type === "drawer" && item.isOpen ? dist + .55 : dist;
						if (effectiveScore < closestScore) {
							closestScore = effectiveScore;
							closest = item;
						}
					}
				}
			}
		}
		this.currentInteractive = closest;
	}
	handleInteraction() {
		if (gameState.isHiding !== null) {
			soundManager.playHidingAction(false);
			gameState.isHiding = null;
			gameState.currentHidingId = null;
			gameState.showSubtitle("You stepped out of hiding.");
			gameState.notify();
			return;
		}
		if (!this.currentInteractive) return;
		const item = this.currentInteractive;
		switch (item.type) {
			case "drawer":
				item.isOpen = !!!item.isOpen;
				if (item.drawerId) gameState.drawersOpen[item.drawerId] = item.isOpen;
				if (item.drawerMesh) {
					if (item.drawerMesh.userData.baseZ === void 0) item.drawerMesh.userData.baseZ = item.drawerMesh.position.z;
					item.drawerMesh.userData.targetPosZ = item.drawerMesh.userData.baseZ + (item.isOpen ? .42 : 0);
				}
				soundManager.playDrawerSound(item.isOpen);
				item.prompt = item.isOpen ? `Press E to close ${item.name}` : `Press E to open ${item.name}`;
				gameState.showSubtitle(item.isOpen ? `Opened ${item.name}. Look inside!` : `Closed ${item.name}.`);
				gameState.notify();
				break;
			case "tap":
				item.isOpen = !item.isOpen;
				soundManager.playWaterTap(item.isOpen);
				if (item.waterStreamMesh) item.waterStreamMesh.visible = item.isOpen;
				item.prompt = item.isOpen ? `Press E to turn off ${item.name}` : `Press E to turn on ${item.name}`;
				item.action?.();
				gameState.showSubtitle(item.isOpen ? `Turned on ${item.name}. Water echoes through the haveli.` : `Turned off ${item.name}.`);
				gameState.notify();
				break;
			case "switch":
				item.isOn = item.isOn === void 0 ? false : !item.isOn;
				soundManager.playLightSwitch(item.isOn);
				if (item.targetLight) {
					item.targetLight.visible = item.isOn;
					item.targetLight.userData.switchedOff = !item.isOn;
				}
				item.prompt = item.isOn ? `Press E to turn off ${item.name}` : `Press E to turn on ${item.name}`;
				item.action?.();
				gameState.showSubtitle(item.isOn ? `Flipped ${item.name} ON.` : `Flipped ${item.name} OFF.`);
				gameState.notify();
				break;
			case "cutters":
				gameState.hasBoltCutters = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.setObjective("Use Heavy Bolt Cutters to cut the outer Iron Gate chains.");
				gameState.showSubtitle("Acquired Heavy Bolt Cutters! You can now cut the chains on the outer Iron Gate.");
				gameState.notify();
				break;
			case "gate_key":
				gameState.hasGateKey = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.setObjective("Use Heavy Gate Key to unlock the outer Iron Gate padlock.");
				gameState.showSubtitle("Acquired Heavy Gate Key! You can now unlock the brass padlock on the outer Iron Gate.");
				gameState.notify();
				break;
			case "door":
				if (item.doorId === "exitDoor") {
					if (!gameState.framePlacedOnDoor) {
						if (gameState.hasPhotoFrame) {
							gameState.framePlacedOnDoor = true;
							gameState.hasPhotoFrame = false;
							gameState.exitUnlocked = true;
							gameState.doorsUnlocked.exitDoor = true;
							soundManager.playFramePlacement();
							soundManager.playHeavyLockUnlock();
							gameState.setObjective("The mansion exit is unsealed! Now cut the gate chains and unlock the padlock to escape!");
							gameState.showSubtitle("The ancestor portrait locks into place! The ancient mansion door unlatches! Rush to the courtyard gate!");
						} else {
							gameState.setObjective("Find the missing photo frame from the Mystic Sanctum to unlock the Exit Door.");
							gameState.showSubtitle("The exit door has an empty photo frame recess. \"Objective: Find the missing photo frame.\"");
							soundManager.playCreepyThud(.4);
						}
					} else {
						item.isOpen = !item.isOpen;
						soundManager.playDoorSound(item.isOpen);
						item.mesh.userData.targetRotY = item.isOpen ? -Math.PI / 2 : 0;
						gameState.showSubtitle(item.isOpen ? "Exit door open! Escape to the courtyard!" : "Exit door closed.");
					}
					gameState.notify();
					break;
				}
				if (!(!item.requiresKey || !!gameState[item.requiresKey] || item.requiresKey === "hasBrassKey" && gameState.hasAtticKey)) {
					gameState.showSubtitle(`Locked! You need the Brass Key or Sanctum Key (search drawers).`);
					soundManager.playCreepyThud(.3);
					return;
				}
				item.isOpen = !item.isOpen;
				soundManager.playDoorSound(item.isOpen);
				item.mesh.userData.targetRotY = item.isOpen ? Math.PI / 2 : 0;
				item.prompt = item.isOpen ? `Close ${item.name}` : `Open ${item.name}`;
				gameState.showSubtitle(item.isOpen ? `Opened ${item.name}` : `Closed ${item.name}`);
				break;
			case "key":
				if (item.id === "key-brass") {
					gameState.hasBrassKey = true;
					gameState.showSubtitle("Collected Old Brass Key! Can unlock Master Bedroom upstairs.");
				} else if (item.id === "key-attic") {
					gameState.hasAtticKey = true;
					gameState.showSubtitle("Collected Sanctum Master Key! Mystic Sanctum is open — also unlocks Master Bedroom!");
				}
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.notify();
				break;
			case "frame":
				gameState.hasPhotoFrame = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				soundManager.playWhisper();
				gameState.setObjective("Bring the Ancestor Photo Frame back to the Grand Exit Door.");
				gameState.showSubtitle("You picked up the Cursed Kalapur Photo Frame! Take it to the exit door without getting caught!");
				gameState.notify();
				break;
			case "battery":
				gameState.batteries += 1;
				gameState.flashlightBattery = 100;
				gameState.flashlightOn = true;
				this.flashlight.visible = true;
				this.flashlightBulb.visible = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.showSubtitle("Battery replaced! Flashlight fully charged.");
				gameState.notify();
				break;
			case "diary":
				__vitePreload(async () => {
					const { DIARY_LORE } = await import("./index-vFN5LzAs.js").then((n) => n.r);
					return { DIARY_LORE };
				}, __vite__mapDeps([0,1]), import.meta.url).then(({ DIARY_LORE }) => {
					gameState.activeDiaryNote = DIARY_LORE[item.id] || null;
					if (!gameState.diariesRead.includes(item.id)) gameState.diariesRead.push(item.id);
					soundManager.playItemPickup();
					gameState.notify();
				});
				break;
			case "hiding":
				soundManager.playHidingAction(true);
				gameState.isHiding = item.hidingType || "wardrobe";
				gameState.currentHidingId = item.id;
				if (item.hidingCameraOffset) this.camera.position.copy(item.hidingCameraOffset);
				gameState.showSubtitle(`Hiding inside ${item.name}. Press E to exit.`);
				gameState.notify();
				break;
			case "crowbar":
				gameState.hasCrowbar = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.setObjective("Use Heavy Crowbar to pry open the Underground Catacomb Hatch in the Storage Room.");
				gameState.showSubtitle("Acquired Heavy Steel Crowbar! You can pry the iron bars on the Underground Catacomb Hatch.");
				gameState.notify();
				break;
			case "bell":
				gameState.hasTantricBell = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.setObjective("Use Sacred Tantric Bell to dispel Tatya Vinchu's demonic seal on the Catacomb Hatch.");
				gameState.showSubtitle("Acquired Sacred Tantric Bell! Ringing this will banish the blood seal guarding the Underground Catacombs.");
				gameState.notify();
				break;
			case "fuel_can":
				gameState.hasFuelCan = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.setObjective("Pour Diesel/Fuel into the Red Mumbai Bus inside the East Courtyard Garage!");
				gameState.showSubtitle("Acquired Fuel Jerrycan! Head to the East Garage via Courtyard or Puja side door.");
				gameState.notify();
				break;
			case "car_battery":
				gameState.hasCarBattery = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.setObjective("Install the 12V Battery inside the Red Mumbai Bus in the East Garage!");
				gameState.showSubtitle("Acquired 12V Bus Battery! Install it in the Red Mumbai Bus.");
				gameState.notify();
				break;
			case "car_key":
				gameState.hasCarKey = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.setObjective("Start the fueled & powered Red Mumbai Bus in the East Garage to drive out!");
				gameState.showSubtitle("Acquired Bus Ignition Key! Now start the Red Mumbai Bus in the East Garage!");
				gameState.notify();
				break;
			case "oars":
				gameState.hasBoatOars = true;
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.setObjective("Descend to the Underground River Crypt Boat Dock beneath Storage Wing!");
				gameState.showSubtitle("Acquired Wooden Boat Oars! Break the Crypt floodgate bars & seal to row to freedom!");
				gameState.notify();
				break;
			case "decoy_pickup":
				if (gameState.decoys >= gameState.maxDecoys) {
					gameState.showSubtitle("Decoy Lota pouch is already full!");
					return;
				}
				gameState.decoys = Math.min(gameState.maxDecoys, gameState.decoys + 1);
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.showSubtitle(`Picked up Brass Decoy Lota! Press [Q] or LURE to distract Tatya. (${gameState.decoys}/${gameState.maxDecoys})`);
				gameState.notify();
				break;
			case "stun_pickup":
				if (gameState.stunCharges >= gameState.maxStunCharges) {
					gameState.showSubtitle("Sacred Vibhuti pouch is already full!");
					return;
				}
				gameState.stunCharges = Math.min(gameState.maxStunCharges, gameState.stunCharges + 1);
				item.collected = true;
				item.action?.();
				soundManager.playItemPickup();
				gameState.showSubtitle(`Collected Sacred Vibhuti Ash! Press [G] or STUN near Villain to freeze them for 9s! (${gameState.stunCharges}/${gameState.maxStunCharges})`);
				gameState.notify();
				break;
			case "secret_bookcase":
				item.isOpen = !item.isOpen;
				gameState.secretPassageOpen = item.isOpen;
				item.mesh.userData.targetRotY = item.isOpen ? Math.PI / 2 : 0;
				soundManager.playSecretPassageGrind();
				item.prompt = item.isOpen ? "Close Revolving Bookshelf [E]" : "Pull Suspicious Book [E]";
				gameState.showSubtitle(item.isOpen ? "RUMBLE... The antique bookshelf swings open, revealing the Secret Archive shortcut to Mystic Sanctum!" : "The revolving bookshelf latches shut.");
				gameState.notify();
				break;
			case "breaker_box":
				if (!gameState.breakerPowerOn) {
					gameState.breakerPowerOn = true;
					soundManager.playBreakerRestore();
					gameState.showSubtitle("CLACK! Main Breaker restored! The haveli lanterns flare back to life!");
				} else {
					soundManager.playLightSwitch(true);
					gameState.showSubtitle("Main Power Breaker is ON and energized.");
				}
				gameState.notify();
				break;
			case "mirror_spook":
				soundManager.playWhisper();
				soundManager.playTantricWhisper(0);
				gameState.screenGlitchIntensity = .65;
				gameState.showSubtitle("Your reflection freezes and grins back... Tatya Vinchu watches through the silver glass!", 3600);
				window.setTimeout(() => {
					if (gameState.ghostState !== "chase") gameState.screenGlitchIntensity = 0;
				}, 500);
				gameState.notify();
				break;
			case "escape_car":
				if (!gameState.carFueled) {
					if (gameState.hasFuelCan) {
						gameState.carFueled = true;
						soundManager.playValveTurnSound();
						gameState.showSubtitle("GLUG... Fuel poured into the Red Mumbai Bus! Now wire the 12V Battery & turn Ignition Key.");
						gameState.setObjective("Red Mumbai Bus fueled! Install 12V Battery and turn Ignition Key in East Garage.");
						gameState.notify();
					} else {
						gameState.showSubtitle("The Red Mumbai Bus fuel tank is bone dry! Find the Fuel Jerrycan hidden inside the haveli drawers.");
						soundManager.playCreepyThud(.4);
					}
					return;
				}
				if (!gameState.carBatteryInstalled) {
					if (gameState.hasCarBattery) {
						gameState.carBatteryInstalled = true;
						soundManager.playBreakerRestore();
						gameState.showSubtitle("SNAP! 12V Battery wired — twin Mumbai Bus headlights blaze through the garage mist! Turn the Ignition Key!");
						gameState.setObjective("Bus headlights blazing! Use the Bus Ignition Key to smash out of Kalapur Garage!");
						gameState.notify();
					} else {
						gameState.showSubtitle("No electrical spark! Find and install the 12V Bus Battery first.");
						soundManager.playCreepyThud(.4);
					}
					return;
				}
				if (!gameState.hasCarKey) {
					gameState.showSubtitle("Bus dashboard & destination board are glowing, but the Bus Ignition Key is missing! Search drawers!");
					soundManager.playCreepyThud(.4);
					return;
				}
				gameState.carStarted = true;
				gameState.escapeRouteTaken = "car";
				gameState.isVictory = true;
				gameState.escapeTimeSeconds = Math.round((Date.now() - gameState.gameStartTime) / 1e3);
				soundManager.playCarIgnitionRoar();
				setTimeout(() => soundManager.playVictoryCelebration(), 700);
				gameState.showSubtitle("VROOOOM! The Red Mumbai BEST Bus smashes through the garage shutter into the storm! YOU ESCAPED!");
				window.dispatchEvent(new CustomEvent("kalapur:escaped"));
				gameState.notify();
				break;
			case "escape_boat":
				if (!gameState.cellarBarsPried) {
					if (gameState.hasCrowbar) {
						gameState.cellarBarsPried = true;
						item.action?.();
						soundManager.playCrowbarPrySound();
						gameState.showSubtitle("CRUNCH! You pried open the rusted floodgate iron bars with the Heavy Crowbar!");
						gameState.setObjective("Floodgate bars removed! Dispel the Crimson Blood Seal with the Sacred Tantric Bell.");
						gameState.notify();
					} else {
						gameState.showSubtitle("Rusted iron floodgate bars block the river boat! Find the Heavy Steel Crowbar in drawers.");
						soundManager.playCreepyThud(.4);
					}
					return;
				}
				if (!gameState.cellarSealBroken) {
					if (gameState.hasTantricBell) {
						gameState.cellarSealBroken = true;
						item.action?.();
						soundManager.playTantricSealBreak();
						gameState.showSubtitle("SHINGG! The Sacred Tantric Bell shatters Tatya's river blood ward! Now row out with Boat Oars!");
						gameState.setObjective("Canal ward broken! Use the Wooden Boat Oars (Secret Archive) to row down the underground river!");
						gameState.notify();
					} else {
						gameState.showSubtitle("A glowing Tantric Blood Seal blocks the canal arch! Ring the Sacred Tantric Bell to shatter it.");
						soundManager.playTantricWhisper();
					}
					return;
				}
				if (!gameState.hasBoatOars) {
					gameState.showSubtitle("The boat is unsealed, but has no paddles! Find Wooden Boat Oars inside the Secret Library Archive.");
					soundManager.playCreepyThud(.4);
					return;
				}
				gameState.cellarValveTurned = true;
				gameState.cellarUnlocked = true;
				gameState.escapeRouteTaken = "cellar";
				gameState.isVictory = true;
				gameState.escapeTimeSeconds = Math.round((Date.now() - gameState.gameStartTime) / 1e3);
				soundManager.playBoatOarSplash();
				setTimeout(() => soundManager.playVictoryCelebration(), 600);
				gameState.showSubtitle("SPLASH... You row silently down the underground Kalapur river into the storm! YOU ESCAPED!");
				window.dispatchEvent(new CustomEvent("kalapur:escaped"));
				gameState.notify();
				break;
			case "exit_gate":
				if (!gameState.exitUnlocked) {
					gameState.showSubtitle("The mansion exit is sealed! You must unlock the Grand Exit Door with the Ancestor Photo Frame first.");
					soundManager.playCreepyThud(.5);
					return;
				}
				if (!gameState.gateChainsCut) {
					if (gameState.hasBoltCutters) {
						gameState.gateChainsCut = true;
						soundManager.playChainCutSound();
						gameState.showSubtitle("You cut through the heavy rusted iron chains with the Bolt Cutters!");
						gameState.setObjective("Now unlock the heavy brass padlock with the Gate Key.");
						gameState.notify();
					} else {
						gameState.showSubtitle("The gate is bound with heavy iron chains! You need Bolt Cutters (hidden in drawers).");
						soundManager.playCreepyThud(.4);
					}
					return;
				}
				if (!gameState.gatePadlockUnlocked) {
					if (gameState.hasGateKey) {
						gameState.gatePadlockUnlocked = true;
						soundManager.playPadlockUnlockSound();
						gameState.showSubtitle("The heavy brass padlock snaps open! The gate is unlocked!");
						gameState.setObjective("Push open the Iron Gate and escape into the storm!");
						gameState.notify();
					} else {
						gameState.showSubtitle("A heavy brass padlock secures the gate latch! You need the Gate Key (hidden in drawers).");
						soundManager.playCreepyThud(.4);
					}
					return;
				}
				gameState.gateUnlocked = true;
				gameState.escapeRouteTaken = "gate";
				gameState.isVictory = true;
				gameState.escapeTimeSeconds = Math.round((Date.now() - gameState.gameStartTime) / 1e3);
				soundManager.playVictoryCelebration();
				gameState.showSubtitle("YOU PUSHED OPEN THE FORTIFIED IRON GATE AND ESCAPED KALAPUR!");
				window.dispatchEvent(new CustomEvent("kalapur:escaped"));
		}
	}
	setPosition(pos, rotY = 0) {
		this.position.set(pos[0], pos[1], pos[2]);
		this.feetY = Math.max(-3, pos[1] - 1.6);
		this.verticalVelocity = 0;
		this.isGrounded = true;
		this.currentEyeHeight = 1.6;
		this.camera.position.copy(this.position);
		this.velocity.set(0, 0, 0);
		this.keys = {};
		this.touchMove.x = 0;
		this.touchMove.z = 0;
		this.touchLook.x = 0;
		this.touchLook.y = 0;
		this.yaw = rotY;
		this.targetYaw = rotY;
		this.pitch = 0;
		this.targetPitch = 0;
		this.camera.rotation.set(0, rotY, 0, "YXZ");
		this.camera.fov = 74;
		this.camera.updateProjectionMatrix();
		this.flashlight.visible = gameState.flashlightOn && gameState.flashlightBattery > 0;
		this.flashlightBulb.visible = this.flashlight.visible;
		gameState.isHiding = null;
		gameState.currentHidingId = null;
		gameState.isCrouching = false;
		gameState.isSprinting = false;
		gameState.touchSprint = false;
		gameState.stamina = 100;
		gameState.checkpointPos = [
			pos[0],
			pos[1],
			pos[2]
		];
		gameState.checkpointRot = rotY;
		gameState.notify();
	}
};
// src/game/ghost.ts
/**
* Sacred Puja Prayer Shrine / Mantra Sanctuary (Ground Floor East-South Wing: X 6..20, Z 10.5..17).
* Evil spirits (Tatya Vinchu & Kalapur Ghost) cannot enter this holy mantra-protected space.
*/
function isInsideMantraSanctuary(x, y, z, margin = 0) {
	return y < 2.5 && x >= 6 - margin && x <= 20.2 && z >= 10.4 - margin && z <= 17.2 + margin;
}
/** Smooth soft radial ground contact shadow texture (created once, zero network requests) */
function createContactShadowTexture() {
	const canvas = document.createElement("canvas");
	canvas.width = 128;
	canvas.height = 128;
	const ctx = canvas.getContext("2d");
	const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
	grad.addColorStop(0, "rgba(0, 0, 0, 0.78)");
	grad.addColorStop(.5, "rgba(0, 0, 0, 0.36)");
	grad.addColorStop(1, "rgba(0, 0, 0, 0)");
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, 128, 128);
	const tex = new CanvasTexture(canvas);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}
/** Vertex-sculpt Tatya Vinchu head centered on +Z with authentic broad cheeks tapering into a sharp V-shaped chin */
function createSculptedTatyaCraniumGeometry() {
	const geo = new SphereGeometry(.34, 42, 34, -Math.PI / 2, Math.PI * 2);
	const pos = geo.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		let x = pos.getX(i);
		let y = pos.getY(i);
		let z = pos.getZ(i);
		y *= 1.09;
		if (y >= -.04 && y <= .16) {
			const cheekBell = Math.cos((y - .04) / .14 * (Math.PI * .5));
			x *= 1.04 + Math.max(0, cheekBell) * .1;
		}
		if (y < 0) {
			const t = MathUtils.clamp(-y / .37, 0, 1);
			x *= 1 - Math.pow(t, .86) * .72;
			const centerProx = Math.max(0, 1 - Math.abs(x) / .22);
			y -= Math.pow(t, 1.4) * .045 * centerProx;
			if (z > 0) {
				z *= 1 - Math.pow(t, 1.15) * .18;
				z += Math.pow(t, 1.6) * .042 * centerProx;
			} else z *= 1 - Math.pow(t, 1) * .34;
		}
		if (z > .07) {
			for (const sx of [-.115, .115]) {
				const dx = (x - sx) / .082;
				const dy = (y - .055) / .072;
				const d2 = dx * dx + dy * dy;
				if (d2 < 1) {
					const factor = 1 - d2;
					z -= factor * factor * .055;
				}
			}
			for (const cx of [-.185, .185]) {
				const dx = (x - cx) / .135;
				const dy = (y + .015) / .095;
				const d2 = dx * dx + dy * dy;
				if (d2 < 1) {
					const factor = 1 - d2;
					z += factor * factor * .045;
				}
			}
			if (y < -.1 && y > -.22 && Math.abs(x) < .115) z -= .018 * (1 - Math.abs(x) / .115);
		}
		pos.setXYZ(i, x, y, z);
	}
	geo.computeVertexNormals();
	return geo;
}
/** Vertex-sculpt a gaunt skull-like wraith head for Kalapur Ghost (face centered on +Z) */
function createSculptedGhostCraniumGeometry() {
	const geo = new SphereGeometry(.28, 36, 28, -Math.PI / 2, Math.PI * 2);
	const pos = geo.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		let x = pos.getX(i);
		let y = pos.getY(i);
		let z = pos.getZ(i);
		y *= 1.18;
		if (y < 0) {
			const chinT = Math.min(1, -y / .33);
			x *= 1 - chinT * .34;
		}
		if (z > .05) {
			for (const sx of [-.092, .092]) {
				const dx = (x - sx) / .075;
				const dy = (y - .045) / .07;
				const d2 = dx * dx + dy * dy;
				if (d2 < 1) {
					const f = 1 - d2;
					z -= f * f * .085;
				}
			}
			for (const cx of [-.12, .12]) {
				const dx = (x - cx) / .085;
				const dy = (y + .08) / .08;
				const d2 = dx * dx + dy * dy;
				if (d2 < 1) {
					const f = 1 - d2;
					z -= f * f * .055;
				}
			}
			for (const zx of [-.135, .135]) {
				const dx = (x - zx) / .075;
				const dy = (y - .005) / .045;
				const d2 = dx * dx + dy * dy;
				if (d2 < 1) z += (1 - d2) * .032;
			}
			const nx = x / .032;
			const ny = (y + .015) / .075;
			if (nx * nx + ny * ny < 1) z += (1 - (nx * nx + ny * ny)) * .042;
			const mx = x / .058;
			const my = (y + .165) / .068;
			if (mx * mx + my * my < 1) z -= (1 - (mx * mx + my * my)) * .078;
		}
		pos.setXYZ(i, x, y, z);
	}
	geo.computeVertexNormals();
	return geo;
}
/** Add subtle vertical cloth pleats to a LatheGeometry skirt/tunic */
function applyClothPleats(geo, radialAmplitude, lobes, minY, maxY) {
	const pos = geo.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i);
		const y = pos.getY(i);
		const z = pos.getZ(i);
		const r = Math.hypot(x, z);
		if (r < .02) continue;
		const t = MathUtils.clamp((y - minY) / Math.max(.001, maxY - minY), 0, 1);
		const ang = Math.atan2(z, x);
		const scale = (r + (Math.sin(ang * lobes + t * 1.4) + .45 * Math.cos(ang * (lobes * 2 - 1))) * radialAmplitude * (1 - t * .55)) / r;
		pos.setXYZ(i, x * scale, y, z * scale);
	}
	geo.computeVertexNormals();
}
var KalapurGhost = class {
	constructor(waypoints) {
		this.state = "patrol";
		this.currentWaypointIndex = 0;
		this.targetPosition = new Vector3();
		this.patrolSpeed = 2;
		this.chaseSpeed = 4.15;
		this.currentSpeed = 2;
		this.stateTimer = 0;
		this.sightKillTimer = 0;
		this.stunTimer = 0;
		this.chaseSteerSign = 1;
		this.lastKnownPlayerPos = new Vector3();
		this.hasDirectVision = false;
		this.footstepTimer = 0;
		this.floatOffset = 0;
		this.tmpSearchSpot = new Vector3();
		this.ghostVeils = [];
		this.lastSpottedDialogueTime = 0;
		this.isChantingDialogue = false;
		this.breakerSabotageTimer = 60;
		this.lastMantraWardTime = 0;
		this.tmpGhostDir = new Vector3();
		this.tmpToPlayer = new Vector3();
		this.tmpRayOrigin = new Vector3();
		this.tmpRay = new Ray();
		this.tmpRayHit = new Vector3();
		this.tmpMoveDir = new Vector3();
		this.tmpBoxX = new Box3();
		this.tmpBoxZ = new Box3();
		this.tmpBoxMin = new Vector3();
		this.tmpBoxMax = new Vector3();
		this.waypoints = waypoints;
		this.position = waypoints[0]?.clone() || new Vector3(0, 4.5, -14);
		this.mesh = new Group();
		this.mesh.name = "KalapurVillain";
		this.mesh.position.copy(this.position);
		const contactShadowTex = createContactShadowTexture();
		const contactShadowMat = new MeshBasicMaterial({
			map: contactShadowTex,
			transparent: true,
			depthWrite: false
		});
		this.ghostGroup = new Group();
		this.ghostGroup.name = "KalapurGhost";
		const ghostShadow = new Mesh(new PlaneGeometry(1.55, 1.55), contactShadowMat);
		ghostShadow.rotation.x = -Math.PI / 2;
		ghostShadow.position.y = .015;
		this.ghostGroup.add(ghostShadow);
		this.ghostTorsoGroup = new Group();
		this.ghostGroup.add(this.ghostTorsoGroup);
		const ghostSariTex = createGhostSariTexture();
		const ghostAlphaTex = createGhostShroudAlphaTexture();
		const ghostFaceTex = createGhostFaceTexture();
		const ghostFaceBump = createGhostFaceBumpTexture();
		const sariMat = new MeshStandardMaterial({
			map: ghostSariTex,
			alphaMap: ghostAlphaTex,
			alphaTest: .42,
			roughness: .92,
			metalness: .03,
			side: 2
		});
		const innerShadowMat = new MeshStandardMaterial({
			color: 1051660,
			roughness: .95,
			side: 2
		});
		const blouseMat = new MeshStandardMaterial({
			color: 5051414,
			roughness: .88,
			metalness: .04
		});
		const corpseSkinMat = new MeshStandardMaterial({
			map: ghostFaceTex,
			bumpMap: ghostFaceBump,
			bumpScale: .018,
			roughness: .68,
			metalness: .06
		});
		const limbSkinMat = new MeshStandardMaterial({
			color: 11248532,
			bumpMap: ghostFaceBump,
			bumpScale: .01,
			roughness: .72,
			metalness: .05
		});
		const ghostHairMat = new MeshStandardMaterial({
			color: 657416,
			roughness: .9,
			metalness: .08
		});
		this.ghostIrisMat = new MeshStandardMaterial({
			color: 16726784,
			emissive: 16719360,
			emissiveIntensity: 3.2,
			roughness: .12
		});
		const sariProfile = [
			new Vector2(.76, .04),
			new Vector2(.68, .35),
			new Vector2(.54, .82),
			new Vector2(.38, 1.32),
			new Vector2(.27, 1.56),
			new Vector2(.24, 1.68)
		];
		const shroudGeo = new LatheGeometry(sariProfile, 28);
		applyClothPleats(shroudGeo, .045, 11, .04, 1.68);
		this.shroudMesh = new Mesh(shroudGeo, sariMat);
		this.shroudMesh.castShadow = true;
		this.ghostTorsoGroup.add(this.shroudMesh);
		const innerShroudGeo = new CylinderGeometry(.22, .56, 1.55, 16, 1, true);
		const innerShroud = new Mesh(innerShroudGeo, innerShadowMat);
		innerShroud.position.y = .84;
		this.ghostTorsoGroup.add(innerShroud);
		const blouseProfile = [
			new Vector2(.23, 1.58),
			new Vector2(.29, 1.82),
			new Vector2(.32, 2.02),
			new Vector2(.18, 2.13),
			new Vector2(.1, 2.18)
		];
		const blouseGeo = new LatheGeometry(blouseProfile, 20);
		const blouseMesh = new Mesh(blouseGeo, blouseMat);
		blouseMesh.scale.set(1.06, 1, .72);
		blouseMesh.castShadow = true;
		this.ghostTorsoGroup.add(blouseMesh);
		const ghostNeck = new Mesh(new CylinderGeometry(.085, .105, .22, 12), limbSkinMat);
		ghostNeck.position.set(0, 2.22, .01);
		this.ghostTorsoGroup.add(ghostNeck);
		const waistDrape = new Mesh(new TorusGeometry(.245, .045, 8, 22), sariMat);
		waistDrape.rotation.x = Math.PI / 2;
		waistDrape.scale.set(1.06, .78, 1);
		waistDrape.position.y = 1.6;
		this.ghostTorsoGroup.add(waistDrape);
		const palluCurve = new CatmullRomCurve3([
			new Vector3(.2, 1.58, .16),
			new Vector3(.02, 1.82, .2),
			new Vector3(-.18, 2.04, .1),
			new Vector3(-.2, 2.06, -.06),
			new Vector3(-.14, 1.64, -.22),
			new Vector3(-.08, .88, -.4)
		]);
		const palluGeo = new TubeGeometry(palluCurve, 24, .058, 8, false);
		palluGeo.scale(1.12, 1, .36);
		const palluMesh = new Mesh(palluGeo, sariMat);
		palluMesh.castShadow = true;
		this.ghostTorsoGroup.add(palluMesh);
		for (let v = 0; v < 4; v++) {
			const ang = v / 4 * Math.PI * 2 + .78;
			const veilGeo = new PlaneGeometry(.22, .92, 2, 4);
			veilGeo.translate(0, -.46, 0);
			const veil = new Mesh(veilGeo, sariMat);
			veil.position.set(Math.cos(ang) * .44, .96, Math.sin(ang) * .44);
			veil.rotation.y = -ang + Math.PI / 2;
			veil.rotation.x = -.18;
			this.ghostTorsoGroup.add(veil);
			this.ghostVeils.push(veil);
		}
		this.headMesh = new Group();
		this.headMesh.position.set(0, 2.42, .02);
		const ghostCranium = new Mesh(createSculptedGhostCraniumGeometry(), corpseSkinMat);
		ghostCranium.castShadow = true;
		this.headMesh.add(ghostCranium);
		const ghostSocketMat = new MeshBasicMaterial({ color: 196866 });
		for (const side of [-1, 1]) {
			const sock = new Mesh(new SphereGeometry(.044, 14, 12), ghostSocketMat);
			sock.scale.set(1, .95, .65);
			sock.position.set(side * .088, .044, .195);
			const eyeGlint = new Mesh(new SphereGeometry(.015, 10, 10), this.ghostIrisMat);
			eyeGlint.position.set(side * .088, .044, .226);
			this.headMesh.add(sock, eyeGlint);
		}
		const mouthVoid = new Mesh(new SphereGeometry(.046, 12, 10), ghostSocketMat);
		mouthVoid.scale.set(.84, 1.24, .42);
		mouthVoid.position.set(0, -.162, .192);
		this.headMesh.add(mouthVoid);
		const ghostToothMat = new MeshStandardMaterial({
			color: 13748138,
			roughness: .48
		});
		for (let gt = -2; gt <= 2; gt++) {
			const upperT = new Mesh(new ConeGeometry(.0075, .022, 4), ghostToothMat);
			upperT.position.set(gt * .014, -.125, .218 - Math.abs(gt) * .004);
			upperT.rotation.x = Math.PI;
			const lowerT = new Mesh(new ConeGeometry(.0065, .018, 4), ghostToothMat);
			lowerT.position.set(gt * .013, -.205, .21 - Math.abs(gt) * .004);
			this.headMesh.add(upperT, lowerT);
		}
		const scalpCap = new Mesh(new SphereGeometry(.288, 22, 14, 0, Math.PI * 2, 0, Math.PI * .44), ghostHairMat);
		scalpCap.scale.set(1.04, 1.2, 1.04);
		scalpCap.rotation.x = -.52;
		scalpCap.position.set(0, .035, -.04);
		this.headMesh.add(scalpCap);
		const backHairGeo = new CylinderGeometry(.27, .4, 1.25, 16, 4, true, Math.PI * .62, Math.PI * .96);
		const backHair = new Mesh(backHairGeo, ghostHairMat);
		backHair.position.set(0, -.42, -.07);
		this.headMesh.add(backHair);
		for (let strand = 0; strand < 14; strand++) {
			const side = strand < 7 ? -1 : 1;
			const idx = strand % 7;
			const xStart = side * (.2 + idx * .015);
			const zStart = .08 - idx * .034;
			const curve = new CatmullRomCurve3([
				new Vector3(xStart * .82, .26, zStart * .85),
				new Vector3(xStart * 1.04, .04, zStart + .015),
				new Vector3(xStart * 1.1, -.26 - idx % 3 * .1, zStart - .03),
				new Vector3(xStart * 1.18, -.58 - idx % 3 * .12, zStart - .08)
			]);
			const lockGeo = new TubeGeometry(curve, 10, .012 + idx % 2 * .004, 5, false);
			const lockMesh = new Mesh(lockGeo, ghostHairMat);
			this.headMesh.add(lockMesh);
		}
		this.ghostTorsoGroup.add(this.headMesh);
		const bangleRedMat = new MeshStandardMaterial({
			color: 10033947,
			roughness: .15,
			metalness: .45
		});
		const bangleGreenMat = new MeshStandardMaterial({
			color: 1467700,
			roughness: .15,
			metalness: .45
		});
		const darkClawMat = new MeshStandardMaterial({
			color: 1971220,
			roughness: .35
		});
		const buildGhostArm = (side) => {
			const armGroup = new Group();
			armGroup.position.set(side * .34, 2.02, .02);
			const shoulderBall = new Mesh(new SphereGeometry(.095, 12, 10), blouseMat);
			shoulderBall.scale.set(.92, 1.15, .88);
			shoulderBall.position.set(side * -.02, .01, 0);
			const sleeveCap = new Mesh(new CapsuleGeometry(.072, .12, 6, 10), blouseMat);
			sleeveCap.position.set(side * .02, -.09, .01);
			sleeveCap.rotation.z = side * -.16;
			armGroup.add(shoulderBall, sleeveCap);
			const upperArm = new Mesh(new CylinderGeometry(.052, .042, .42, 10), limbSkinMat);
			upperArm.position.set(side * .05, -.26, .05);
			upperArm.rotation.set(-.35, 0, side * -.12);
			armGroup.add(upperArm);
			const elbow = new Mesh(new SphereGeometry(.044, 8, 8), limbSkinMat);
			elbow.position.set(side * .07, -.45, .13);
			armGroup.add(elbow);
			const forearm = new Mesh(new CylinderGeometry(.04, .03, .44, 10), limbSkinMat);
			forearm.position.set(side * .05, -.58, .32);
			forearm.rotation.set(-.92, 0, side * .08);
			armGroup.add(forearm);
			for (let b = 0; b < 3; b++) {
				const bangle = new Mesh(new TorusGeometry(.042, .007, 6, 14), b % 2 === 0 ? bangleRedMat : bangleGreenMat);
				bangle.position.set(side * .04, -.68 - b * .015, .46 + b * .02);
				bangle.rotation.x = .65;
				armGroup.add(bangle);
			}
			const hand = new Group();
			hand.position.set(side * .03, -.74, .53);
			hand.rotation.x = -.35;
			const palm = new Mesh(new SphereGeometry(.048, 10, 8), limbSkinMat);
			palm.scale.set(.95, .55, 1.25);
			hand.add(palm);
			const fingerSpread = [
				-.032,
				-.014,
				.004,
				.022,
				.038
			];
			for (let f = 0; f < 5; f++) {
				const fLen = side === 1 && f === 0 || side === -1 && f === 4 ? .07 : .115 - Math.abs(f - 2) * .012;
				const fCurve = new CatmullRomCurve3([
					new Vector3(fingerSpread[f], 0, .04),
					new Vector3(fingerSpread[f] * 1.15, -.018, .04 + fLen * .6),
					new Vector3(fingerSpread[f] * 1.2, -.052, .04 + fLen)
				]);
				const fingerGeo = new TubeGeometry(fCurve, 6, .009, 5, false);
				const finger = new Mesh(fingerGeo, limbSkinMat);
				const claw = new Mesh(new ConeGeometry(.008, .032, 4), darkClawMat);
				claw.position.set(fingerSpread[f] * 1.2, -.062, .04 + fLen + .01);
				claw.rotation.x = Math.PI * .72;
				hand.add(finger, claw);
			}
			armGroup.add(hand);
			return armGroup;
		};
		this.leftArm = buildGhostArm(-1);
		this.rightArm = buildGhostArm(1);
		this.ghostTorsoGroup.add(this.leftArm, this.rightArm);
		this.mesh.add(this.ghostGroup);
		this.tatyaGroup = new Group();
		this.tatyaGroup.name = "TatyaVinchoo";
		const tatyaShadow = new Mesh(new PlaneGeometry(1.3, 1.3), contactShadowMat);
		tatyaShadow.rotation.x = -Math.PI / 2;
		tatyaShadow.position.y = .015;
		this.tatyaGroup.add(tatyaShadow);
		this.tatyaBodyGroup = new Group();
		this.tatyaGroup.add(this.tatyaBodyGroup);
		const tatyaPlaidTex = createTatyaPlaidShirtTexture();
		const tatyaFabricBump = createTatyaFabricBumpTexture();
		const tatyaDenimTex = createTatyaDenimTexture();
		const tatyaFaceTex = createTatyaDollFaceTexture();
		const tatyaSkinBump = createTatyaSkinBumpTexture();
		const tatyaHairTex = createTatyaHairTexture();
		const plaidMat = new MeshStandardMaterial({
			map: tatyaPlaidTex,
			bumpMap: tatyaFabricBump,
			bumpScale: .016,
			roughness: .82,
			metalness: .03
		});
		const dollSkinMat = new MeshStandardMaterial({
			map: tatyaFaceTex,
			bumpMap: tatyaSkinBump,
			bumpScale: .008,
			roughness: .56,
			metalness: .02
		});
		const dollLimbSkinMat = new MeshStandardMaterial({
			color: 16175042,
			bumpMap: tatyaSkinBump,
			bumpScale: .006,
			roughness: .54,
			metalness: .02
		});
		const bluePantMat = new MeshStandardMaterial({
			map: tatyaDenimTex,
			bumpMap: tatyaFabricBump,
			bumpScale: .014,
			roughness: .86,
			metalness: .03
		});
		const ribbonBlueMat = new MeshStandardMaterial({
			color: 1917084,
			roughness: .45,
			metalness: .08,
			side: 2
		});
		const shoeLeatherMat = new MeshStandardMaterial({
			color: 1381396,
			roughness: .52,
			metalness: .12
		});
		const woodSoleMat = new MeshStandardMaterial({
			color: 7025169,
			roughness: .82
		});
		const brassMat = new MeshStandardMaterial({
			color: 14261030,
			metalness: .88,
			roughness: .25
		});
		const steelBladeMat = new MeshStandardMaterial({
			color: 14870768,
			metalness: .94,
			roughness: .14
		});
		const bloodMat = new MeshStandardMaterial({
			color: 14427686,
			roughness: .16,
			metalness: .12
		});
		const teethMat = new MeshStandardMaterial({
			color: 16513006,
			roughness: .28
		});
		const tatyaAuburnHairMat = new MeshStandardMaterial({
			map: tatyaHairTex,
			color: 12077602,
			roughness: .94,
			metalness: .02
		});
		const tatyaBrowMat = new MeshStandardMaterial({
			color: 8330525,
			roughness: .65
		});
		this.tatyaIrisMat = new MeshStandardMaterial({
			color: 4924949,
			emissive: 6687748,
			emissiveIntensity: .14,
			roughness: .14
		});
		const tunicProfile = [
			new Vector2(.45, .58),
			new Vector2(.43, .76),
			new Vector2(.41, 1.02),
			new Vector2(.36, 1.28),
			new Vector2(.31, 1.44),
			new Vector2(.18, 1.51)
		];
		const tunicGeo = new LatheGeometry(tunicProfile, 26);
		applyClothPleats(tunicGeo, .018, 10, .58, 1.44);
		const tatyaTorso = new Mesh(tunicGeo, plaidMat);
		tatyaTorso.scale.set(1.06, 1, .88);
		tatyaTorso.castShadow = true;
		this.tatyaBodyGroup.add(tatyaTorso);
		const tatyaNeck = new Mesh(new CylinderGeometry(.115, .135, .18, 14), dollLimbSkinMat);
		tatyaNeck.position.set(0, 1.54, .02);
		this.tatyaBodyGroup.add(tatyaNeck);
		const collarRing = new Mesh(new TorusGeometry(.19, .042, 8, 20), plaidMat);
		collarRing.rotation.x = Math.PI / 2 + .16;
		collarRing.position.set(0, 1.49, .03);
		this.tatyaBodyGroup.add(collarRing);
		const bowKnot = new Mesh(new SphereGeometry(.052, 10, 10), ribbonBlueMat);
		bowKnot.position.set(0, 1.48, .27);
		this.tatyaBodyGroup.add(bowKnot);
		for (const side of [-1, 1]) {
			const tailRibbon = new Mesh(new BoxGeometry(.085, .2, .018), ribbonBlueMat);
			tailRibbon.position.set(side * .068, 1.38, .295);
			tailRibbon.rotation.z = side * -.44;
			tailRibbon.rotation.x = -.22;
			this.tatyaBodyGroup.add(tailRibbon);
		}
		this.tatyaHead = new Group();
		this.tatyaHead.position.set(0, 1.81, .015);
		const headCranium = new Mesh(createSculptedTatyaCraniumGeometry(), dollSkinMat);
		headCranium.castShadow = true;
		this.tatyaHead.add(headCranium);
		const scleraMat = new MeshStandardMaterial({
			color: 16513267,
			roughness: .16
		});
		const eyelinerMat = new MeshStandardMaterial({
			color: 8003869,
			roughness: .48
		});
		const pupilMat = new MeshStandardMaterial({
			color: 591108,
			roughness: .08
		});
		const catchlightMat = new MeshBasicMaterial({ color: 16777215 });
		const tatyaCorneaMat = new MeshPhysicalMaterial({
			color: 16777215,
			roughness: .04,
			clearcoat: 1,
			transparent: true,
			opacity: .26
		});
		for (const side of [-1, 1]) {
			const eyeGroup = new Group();
			eyeGroup.position.set(side * .112, .056, .278);
			const eyeRim = new Mesh(new TorusGeometry(.054, .0085, 8, 22), eyelinerMat);
			eyeRim.scale.set(1.12, .9, .9);
			eyeRim.position.z = .018;
			eyeRim.rotation.z = side * -.08;
			eyeGroup.add(eyeRim);
			const sclera = new Mesh(new SphereGeometry(.05, 16, 14), scleraMat);
			sclera.scale.set(1.08, .88, .72);
			eyeGroup.add(sclera);
			const iris = new Mesh(new CylinderGeometry(.027, .027, .012, 18), this.tatyaIrisMat);
			iris.rotation.x = Math.PI / 2;
			iris.position.z = .033;
			eyeGroup.add(iris);
			const pupil = new Mesh(new SphereGeometry(.013, 10, 10), pupilMat);
			pupil.position.z = .037;
			eyeGroup.add(pupil);
			const glint = new Mesh(new SphereGeometry(.006, 6, 6), catchlightMat);
			glint.position.set(.01, .01, .042);
			eyeGroup.add(glint);
			const cornea = new Mesh(new SphereGeometry(.052, 14, 12), tatyaCorneaMat);
			cornea.scale.set(1.08, .88, .74);
			eyeGroup.add(cornea);
			this.tatyaHead.add(eyeGroup);
		}
		for (const side of [-1, 1]) {
			const browCurve = new CatmullRomCurve3([
				new Vector3(side * .056, .132, .308),
				new Vector3(side * .114, .15, .304),
				new Vector3(side * .174, .128, .278)
			]);
			const browGeo = new TubeGeometry(browCurve, 10, .0095, 6, false);
			const brow = new Mesh(browGeo, tatyaBrowMat);
			this.tatyaHead.add(brow);
		}
		const noseProfile = [
			new Vector2(.025, 0),
			new Vector2(.023, .036),
			new Vector2(.019, .072),
			new Vector2(.012, .1),
			new Vector2(.002, .11)
		];
		const noseGeo = new LatheGeometry(noseProfile, 16);
		noseGeo.rotateX(Math.PI / 2 + .34);
		const puppetNose = new Mesh(noseGeo, dollLimbSkinMat);
		puppetNose.position.set(0, .028, .305);
		this.tatyaHead.add(puppetNose);
		for (const side of [-1, 1]) {
			const ear = new Mesh(new SphereGeometry(.062, 12, 10), dollLimbSkinMat);
			ear.scale.set(.46, 1.04, .82);
			ear.position.set(side * .362, .012, -.01);
			ear.rotation.y = side * .25;
			this.tatyaHead.add(ear);
		}
		const lipMat = new MeshStandardMaterial({
			color: 12131356,
			roughness: .26
		});
		const upperLipCurve = new CatmullRomCurve3([
			new Vector3(-.088, -.108, .256),
			new Vector3(-.044, -.132, .276),
			new Vector3(0, -.14, .284),
			new Vector3(.044, -.132, .276),
			new Vector3(.088, -.108, .256)
		]);
		const upperLip = new Mesh(new TubeGeometry(upperLipCurve, 14, .0085, 6, false), lipMat);
		this.tatyaHead.add(upperLip);
		const smileGleamCurve = new CatmullRomCurve3([
			new Vector3(-.074, -.116, .258),
			new Vector3(0, -.147, .282),
			new Vector3(.074, -.116, .258)
		]);
		const smileGleam = new Mesh(new TubeGeometry(smileGleamCurve, 12, .006, 5, false), teethMat);
		this.tatyaHead.add(smileGleam);
		this.tatyaJaw = new Group();
		this.tatyaJaw.position.set(0, -.165, .145);
		const chinGeo = new SphereGeometry(.115, 16, 12, -Math.PI / 2, Math.PI * 2, Math.PI * .42, Math.PI * .58);
		const chinPos = chinGeo.attributes.position;
		for (let i = 0; i < chinPos.count; i++) {
			let cx = chinPos.getX(i);
			let cy = chinPos.getY(i);
			let cz = chinPos.getZ(i);
			const tChin = MathUtils.clamp(-cy / .115, 0, 1);
			cx *= .85 - tChin * .52;
			cz *= .92 - tChin * .28;
			chinPos.setXYZ(i, cx, cy, cz);
		}
		chinGeo.computeVertexNormals();
		const chinMesh = new Mesh(chinGeo, dollLimbSkinMat);
		chinMesh.position.set(0, -.025, .032);
		this.tatyaJaw.add(chinMesh);
		const mouthDarkCavity = new Mesh(new SphereGeometry(.056, 10, 8), new MeshBasicMaterial({ color: 1442563 }));
		mouthDarkCavity.scale.set(1, .42, .55);
		mouthDarkCavity.position.set(0, .015, .068);
		this.tatyaJaw.add(mouthDarkCavity);
		const lowerLipCurve = new CatmullRomCurve3([
			new Vector3(-.08, .044, .106),
			new Vector3(0, .006, .136),
			new Vector3(.08, .044, .106)
		]);
		const lowerLip = new Mesh(new TubeGeometry(lowerLipCurve, 12, .0085, 6, false), lipMat);
		this.tatyaJaw.add(lowerLip);
		this.tatyaHead.add(this.tatyaJaw);
		const hairCrown = new Mesh(new SphereGeometry(.348, 22, 14, 0, Math.PI * 2, 0, Math.PI * .47), tatyaAuburnHairMat);
		hairCrown.scale.set(1.09, 1.07, 1.04);
		hairCrown.rotation.x = -.6;
		hairCrown.position.set(0, .054, -.036);
		this.tatyaHead.add(hairCrown);
		const curlGeo = new DodecahedronGeometry(.06, 1);
		for (let h = 0; h < 48; h++) {
			const angle = .36 + h / 48 * (Math.PI * 2 - .72);
			const rBase = .29 + h % 3 * .026;
			const curl = new Mesh(curlGeo, tatyaAuburnHairMat);
			curl.scale.set(.98 + h % 3 * .14, .86 + h % 2 * .22, .96 + (h + 1) % 3 * .14);
			curl.position.set(Math.cos(angle) * rBase * 1.06, .225 + Math.sin(h * 1.9) * .048, Math.sin(angle) * rBase - .045);
			curl.rotation.set(h * .7, angle, h * .5);
			this.tatyaHead.add(curl);
		}
		for (const side of [-1, 1]) for (let sb = 0; sb < 3; sb++) {
			const tuft = new Mesh(curlGeo, tatyaAuburnHairMat);
			tuft.scale.set(.92, 1.12, .9);
			tuft.position.set(side * (.345 + sb * .012), .18 - sb * .056, .07 - sb * .015);
			this.tatyaHead.add(tuft);
		}
		for (let b = -4; b <= 4; b++) {
			const bangCurl = new Mesh(curlGeo, tatyaAuburnHairMat);
			bangCurl.scale.set(.84, .74, .86);
			const centerArchLift = Math.max(0, 1 - Math.abs(b) / 3.5) * .036;
			bangCurl.position.set(b * .048, .232 + centerArchLift, .225 - Math.abs(b) * .016);
			bangCurl.rotation.set(.4, b * .22, b * .15);
			this.tatyaHead.add(bangCurl);
		}
		this.tatyaBodyGroup.add(this.tatyaHead);
		const buildTatyaLeg = (side) => {
			const legGroup = new Group();
			legGroup.position.set(side * .19, .62, 0);
			const pantProfile = [
				new Vector2(.088, -.52),
				new Vector2(.145, -.44),
				new Vector2(.125, -.28),
				new Vector2(.162, -.1),
				new Vector2(.145, 0)
			];
			const pantGeo = new LatheGeometry(pantProfile, 16);
			applyClothPleats(pantGeo, .012, 7, -.52, 0);
			const pantMesh = new Mesh(pantGeo, bluePantMat);
			pantMesh.castShadow = true;
			legGroup.add(pantMesh);
			const ankleRibbon = new Mesh(new TorusGeometry(.086, .016, 6, 14), ribbonBlueMat);
			ankleRibbon.rotation.x = Math.PI / 2;
			ankleRibbon.position.y = -.51;
			legGroup.add(ankleRibbon);
			const shoeGroup = new Group();
			shoeGroup.position.set(0, -.57, .05);
			const vamp = new Mesh(new SphereGeometry(.105, 14, 12), shoeLeatherMat);
			vamp.scale.set(.95, .68, 1.55);
			vamp.position.set(0, 0, .02);
			vamp.castShadow = true;
			shoeGroup.add(vamp);
			const collar = new Mesh(new CylinderGeometry(.082, .095, .09, 12), shoeLeatherMat);
			collar.position.set(0, .055, -.025);
			shoeGroup.add(collar);
			const sole = new Mesh(new CylinderGeometry(.106, .11, .032, 14), woodSoleMat);
			sole.scale.set(.96, 1, 1.58);
			sole.position.set(0, -.048, .02);
			shoeGroup.add(sole);
			legGroup.add(shoeGroup);
			return legGroup;
		};
		this.tatyaLeftLeg = buildTatyaLeg(-1);
		this.tatyaRightLeg = buildTatyaLeg(1);
		this.tatyaGroup.add(this.tatyaLeftLeg, this.tatyaRightLeg);
		const buildTatyaArm = (side) => {
			const armGroup = new Group();
			armGroup.position.set(side * .37, 1.38, .02);
			const shoulderCap = new Mesh(new SphereGeometry(.11, 12, 10), plaidMat);
			armGroup.add(shoulderCap);
			const armRig = new Group();
			armRig.rotation.set(-.38, 0, side * .22);
			const sleeveProfile = [
				new Vector2(.068, -.44),
				new Vector2(.105, -.34),
				new Vector2(.095, -.18),
				new Vector2(.115, -.04),
				new Vector2(.088, .02)
			];
			const sleeveMesh = new Mesh(new LatheGeometry(sleeveProfile, 14), plaidMat);
			sleeveMesh.castShadow = true;
			armRig.add(sleeveMesh);
			const cuffRibbon = new Mesh(new TorusGeometry(.072, .014, 6, 14), ribbonBlueMat);
			cuffRibbon.position.set(0, -.435, 0);
			cuffRibbon.rotation.x = Math.PI / 2;
			armRig.add(cuffRibbon);
			for (const rOff of [-.032, .032]) {
				const cuffTail = new Mesh(new BoxGeometry(.022, .28, .006), ribbonBlueMat);
				cuffTail.position.set(side * .038 + rOff * .45, -.57, .015);
				cuffTail.rotation.z = side * -.14 + rOff * 1.4;
				cuffTail.rotation.x = .24;
				armRig.add(cuffTail);
			}
			const wrist = new Mesh(new SphereGeometry(.056, 10, 10), dollLimbSkinMat);
			wrist.position.set(0, -.46, 0);
			armRig.add(wrist);
			const hand = new Group();
			hand.position.set(0, -.52, .03);
			hand.rotation.x = -.35;
			const palm = new Mesh(new SphereGeometry(.064, 12, 10), dollLimbSkinMat);
			palm.scale.set(.95, .72, 1.15);
			hand.add(palm);
			const fingerXs = [
				-.042,
				-.018,
				.004,
				.026,
				.046
			];
			for (let f = 0; f < 5; f++) {
				const fLen = side === 1 && f === 0 || side === -1 && f === 4 ? .048 : .074 - Math.abs(f - 2) * .008;
				const fCurve = new CatmullRomCurve3([
					new Vector3(fingerXs[f], 0, .035),
					new Vector3(fingerXs[f] * 1.05, -.012, .035 + fLen * .6),
					new Vector3(fingerXs[f] * 1.05, -.032, .035 + fLen)
				]);
				const finger = new Mesh(new TubeGeometry(fCurve, 5, .0125, 6, false), dollLimbSkinMat);
				const nail = new Mesh(new SphereGeometry(.011, 6, 6), bloodMat);
				nail.scale.set(.9, .5, 1.3);
				nail.position.set(fingerXs[f] * 1.05, -.027, .035 + fLen + .004);
				hand.add(finger, nail);
			}
			armRig.add(hand);
			armGroup.add(armRig);
			return armGroup;
		};
		this.tatyaLeftArm = buildTatyaArm(-1);
		this.tatyaRightArm = buildTatyaArm(1);
		this.tatyaBlade = new Group();
		this.tatyaBlade.position.set(.09, -.49, .22);
		this.tatyaBlade.rotation.set(Math.PI / 2 - .12, 0, .18);
		const grip = new Mesh(new CylinderGeometry(.022, .026, .16, 10), brassMat);
		const pommel = new Mesh(new SphereGeometry(.036, 10, 10), brassMat);
		pommel.position.y = -.095;
		const guard = new Mesh(new TorusGeometry(.055, .014, 6, 12, Math.PI), brassMat);
		guard.position.y = .08;
		guard.rotation.z = Math.PI;
		this.tatyaBlade.add(grip, pommel, guard);
		const bladeShape = new Shape();
		bladeShape.moveTo(-.022, .085);
		bladeShape.quadraticCurveTo(-.03, .28, .016, .48);
		bladeShape.lineTo(.055, .58);
		bladeShape.quadraticCurveTo(.018, .34, .024, .085);
		bladeShape.closePath();
		const bladeGeo = new ExtrudeGeometry(bladeShape, {
			depth: .012,
			bevelEnabled: true,
			bevelThickness: .004,
			bevelSize: .004,
			bevelSegments: 2
		});
		bladeGeo.center();
		const bladeMesh = new Mesh(bladeGeo, steelBladeMat);
		bladeMesh.position.set(.012, .33, 0);
		const bloodTip = new Mesh(new ConeGeometry(.022, .14, 6), bloodMat);
		bloodTip.position.set(.038, .52, 0);
		bloodTip.rotation.z = -.28;
		this.tatyaBlade.add(bladeMesh, bloodTip);
		this.tatyaRightArm.add(this.tatyaBlade);
		this.tatyaBodyGroup.add(this.tatyaLeftArm, this.tatyaRightArm);
		this.mesh.add(this.tatyaGroup);
		this.eyesLight = new PointLight(16717824, .45, 2.5, 2.2);
		this.eyesLight.position.set(0, 1.82, .52);
		this.mesh.add(this.eyesLight);
		this.updateVillainModel();
		this.selectNextWaypoint();
	}
	updateVillainModel() {
		const isTatya = gameState.settings.villainType === "tatya";
		this.tatyaGroup.visible = isTatya;
		this.ghostGroup.visible = !isTatya;
		this.eyesLight.position.y = isTatya ? 1.8 : 2.42;
	}
	selectNextWaypoint() {
		if (this.waypoints.length === 0) return;
		this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
		this.targetPosition.copy(this.waypoints[this.currentWaypointIndex]);
	}
	update(delta, playerPos, isPlayerHiding, isPlayerSprinting, isPlayerCrouching, isPlayerMoving, isFlashlightOn, colliders, onCatchPlayer, interactives) {
		this.stateTimer += delta;
		this.floatOffset += delta * 2.5;
		const isTatya = gameState.settings.villainType === "tatya";
		const diff = gameState.settings.difficulty || "normal";
		const dayScale = 1 + (gameState.currentDay - 1) * .08;
		const speedMult = (diff === "hardcore" ? 1.24 : diff === "nightmare" ? 1.12 : 1) * dayScale;
		const hearingMult = (diff === "hardcore" ? 1.32 : diff === "nightmare" ? 1.16 : 1) * dayScale;
		if (this.stunTimer > 0) {
			this.stunTimer = Math.max(0, this.stunTimer - delta);
			gameState.villainStunTimer = this.stunTimer;
			this.currentSpeed = 0;
			this.sightKillTimer = 0;
			this.state = "patrol";
			gameState.ghostState = "patrol";
			gameState.ghostAlertLevel = 0;
			gameState.screenGlitchIntensity = 0;
			this.eyesLight.color.setHex(16096779);
			this.eyesLight.intensity = .75 + Math.sin(performance.now() * .03) * .35;
			const tremble = Math.sin(performance.now() * .045) * .14;
			if (isTatya) {
				this.tatyaHead.rotation.z = tremble;
				this.tatyaHead.rotation.x = .32;
				this.tatyaJaw.rotation.x = 0;
				this.tatyaLeftArm.rotation.x = .6;
				this.tatyaRightArm.rotation.x = .6;
				this.tatyaBodyGroup.rotation.x = .14;
			} else {
				this.headMesh.rotation.z = tremble;
				this.headMesh.rotation.x = .3;
				this.leftArm.rotation.x = .45;
				this.rightArm.rotation.x = .45;
			}
			if (this.stunTimer === 0) {
				this.eyesLight.color.setHex(16716032);
				this.eyesLight.intensity = .9;
				if (isTatya) {
					this.tatyaHead.rotation.x = 0;
					this.tatyaBodyGroup.rotation.x = 0;
					soundManager.playTatyaVoiceChant(0, true);
				} else {
					this.headMesh.rotation.x = 0;
					this.leftArm.rotation.x = 0;
					this.rightArm.rotation.x = 0;
				}
				soundManager.playPuppetScreech();
				gameState.showSubtitle(isTatya ? "Tatya Vinchu shakes off the Vibhuti ash! 'OM PHAT SWAHA!'" : "The Kalapur Ghost shrieks back into the hunt!", 3200);
				gameState.notify();
			}
			return;
		}
		gameState.villainStunTimer = 0;
		if (gameState.breakerPowerOn && this.state !== "chase" && this.position.y >= -.6) {
			this.breakerSabotageTimer -= delta * (diff === "hardcore" ? 1.5 : diff === "nightmare" ? 1.2 : 1);
			if (this.breakerSabotageTimer <= 0) {
				this.breakerSabotageTimer = diff === "hardcore" ? 45 + Math.random() * 25 : 65 + Math.random() * 35;
				gameState.breakerPowerOn = false;
				soundManager.playBreakerOutage();
				gameState.showSubtitle(isTatya ? "POWER CUT! Tatya Vinchu tripped the Main Breaker in the Grand Foyer!" : "POWER CUT! Spectral surge blew the Main Breaker in the Grand Foyer!", 4800);
				gameState.notify();
			}
		}
		if (interactives) {
			for (const item of interactives) if (item.type === "door" && !item.isOpen && item.doorId !== "exitDoor") {
				if (this.position.distanceTo(item.position) < 2) {
					item.isOpen = true;
					item.mesh.rotation.y = Math.PI / 2;
					item.mesh.userData.targetRotY = Math.PI / 2;
					soundManager.playDoorSound(true);
					soundManager.playCreepyThud(.85);
					if (isTatya) {
						gameState.showSubtitle("TATYA BASHED THE DOOR OPEN! 'OM PHAT SWAHA!'", 3500);
						soundManager.playTatyaVoiceChant(0, true);
					} else gameState.showSubtitle("THE GHOST BASHED THE DOOR OPEN! RUN!", 2800);
				}
			}
		}
		if (isTatya) {
			const strideSpeed = this.state === "chase" ? .012 : .0075;
			const walkCycle = performance.now() * strideSpeed;
			const movingFactor = this.currentSpeed > .1 ? 1 : .08;
			this.tatyaLeftLeg.rotation.x = Math.sin(walkCycle) * .42 * movingFactor;
			this.tatyaRightLeg.rotation.x = -Math.sin(walkCycle) * .42 * movingFactor;
			this.tatyaLeftArm.rotation.x = this.state === "chase" ? -.55 + Math.sin(walkCycle * 1.3) * .25 : -Math.sin(walkCycle) * .34 * movingFactor;
			const targetBodyLean = this.state === "chase" ? .16 : .04 * movingFactor;
			this.tatyaBodyGroup.rotation.x = MathUtils.damp(this.tatyaBodyGroup.rotation.x, targetBodyLean, 8, delta);
			this.tatyaBodyGroup.rotation.z = Math.sin(walkCycle) * .035 * movingFactor;
			this.tatyaBodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * .025 * movingFactor;
			if (this.state === "chase") {
				this.tatyaRightArm.rotation.x = .88 + Math.sin(walkCycle * 1.8) * .26;
				this.tatyaRightArm.rotation.z = -.14;
				this.tatyaIrisMat.emissiveIntensity = MathUtils.damp(this.tatyaIrisMat.emissiveIntensity, 1.85, 8, delta);
			} else {
				this.tatyaRightArm.rotation.x = Math.sin(walkCycle) * .34 * movingFactor;
				this.tatyaRightArm.rotation.z = -.28;
				this.tatyaIrisMat.emissiveIntensity = MathUtils.damp(this.tatyaIrisMat.emissiveIntensity, .14, 6, delta);
			}
			const eerieTilt = this.state === "chase" ? Math.sin(walkCycle * .5) * .16 : Math.sin(performance.now() * .0022) * .11;
			this.tatyaHead.rotation.z = eerieTilt;
			if (this.state === "chase" || this.state === "patrol" && this.currentSpeed > 0) this.tatyaHead.rotation.y = MathUtils.damp(this.tatyaHead.rotation.y, 0, 10, delta);
			if (this.isChantingDialogue || this.state === "chase") {
				const jawOpen = Math.max(0, Math.sin(performance.now() * .024) * .38);
				this.tatyaJaw.rotation.x = MathUtils.damp(this.tatyaJaw.rotation.x, jawOpen, 18, delta);
				this.eyesLight.intensity = MathUtils.damp(this.eyesLight.intensity, 1.45, 10, delta);
			} else {
				this.tatyaJaw.rotation.x = MathUtils.damp(this.tatyaJaw.rotation.x, .03, 10, delta);
				this.eyesLight.intensity = MathUtils.damp(this.eyesLight.intensity, .75, 5, delta);
			}
			this.mesh.position.y = this.position.y;
		} else {
			const t = performance.now() * .001;
			const stride = this.state === "chase" ? 8 : 4.2;
			const armReach = this.state === "chase" ? -.95 : -.32;
			this.leftArm.rotation.x = MathUtils.damp(this.leftArm.rotation.x, armReach + Math.sin(t * stride) * .14, 7, delta);
			this.rightArm.rotation.x = MathUtils.damp(this.rightArm.rotation.x, armReach - Math.sin(t * stride) * .14, 7, delta);
			this.leftArm.rotation.z = -.08 + Math.sin(t * 3.1) * .08;
			this.rightArm.rotation.z = .08 - Math.sin(t * 3.1) * .08;
			const neckTwitch = Math.sin(t * 2.1) * .14 + (this.state === "chase" ? Math.sin(t * 17) * .04 : 0);
			this.headMesh.rotation.z = neckTwitch;
			if (this.state === "chase") {
				this.headMesh.rotation.y = MathUtils.damp(this.headMesh.rotation.y, 0, 10, delta);
				this.ghostIrisMat.emissiveIntensity = MathUtils.damp(this.ghostIrisMat.emissiveIntensity, 2.8, 8, delta);
				this.eyesLight.intensity = MathUtils.damp(this.eyesLight.intensity, 1.55, 8, delta);
			} else {
				this.ghostIrisMat.emissiveIntensity = MathUtils.damp(this.ghostIrisMat.emissiveIntensity, 1.4, 6, delta);
				this.eyesLight.intensity = MathUtils.damp(this.eyesLight.intensity, .85, 6, delta);
			}
			this.ghostTorsoGroup.rotation.x = this.state === "chase" ? .12 : .03;
			for (let v = 0; v < this.ghostVeils.length; v++) this.ghostVeils[v].rotation.x = Math.sin(t * 2.6 + v * 1.4) * .11;
			this.mesh.position.y = this.position.y;
		}
		if (isInsideMantraSanctuary(this.position.x, this.position.y, this.position.z, .15)) {
			if (this.position.x - 5.7 <= this.position.z - 10.1) this.position.x = 5.45;
			else this.position.z = 9.9;
			this.mesh.position.set(this.position.x, this.position.y, this.position.z);
		}
		const distToPlayer = this.position.distanceTo(playerPos);
		const horizDist = Math.hypot(this.position.x - playerPos.x, this.position.z - playerPos.z);
		const vertDiff = Math.abs(this.position.y + 1.1 - playerPos.y);
		const closeReachRange = diff === "hardcore" ? 1.55 : diff === "nightmare" ? 1.45 : 1.38;
		const playerInMantraPlace = isInsideMantraSanctuary(playerPos.x, playerPos.y - 1.6, playerPos.z, .05);
		gameState.ghostDistance = distToPlayer;
		if (isTatya && distToPlayer < 14 && !isPlayerHiding) {
			const now = performance.now();
			if (this.hasDirectVision && now - this.lastSpottedDialogueTime > 14e3) {
				this.lastSpottedDialogueTime = now;
				this.isChantingDialogue = true;
				soundManager.playTatyaVoiceChant(distToPlayer / 14, true);
				gameState.showSubtitle("TATYA VINCHOO: 'OM PHAT SWAHA! MAZE NAAV TATYA VINCHOO!'", 4500);
			}
		}
		this.footstepTimer += delta;
		const stepInterval = this.state === "chase" ? .35 : .65;
		if (this.footstepTimer > stepInterval) {
			this.footstepTimer = 0;
			if (distToPlayer < 24) {
				const pan = Math.max(-1, Math.min(1, (this.position.x - playerPos.x) / 12));
				soundManager.playGhostStep(pan, distToPlayer / 24);
			}
		}
		let noiseRadius = 0;
		if (!isPlayerHiding) {
			if (isPlayerSprinting && isPlayerMoving) noiseRadius = 10 * hearingMult;
			else if (isPlayerMoving && !isPlayerCrouching) noiseRadius = 3.5 * hearingMult;
		}
		const ghostHearsNoise = noiseRadius > 0 && distToPlayer <= noiseRadius;
		this.hasDirectVision = !isPlayerHiding && this.checkLineOfSight(playerPos, colliders, distToPlayer, isFlashlightOn, isPlayerCrouching);
		switch (this.state) {
			case "patrol":
				this.currentSpeed = this.patrolSpeed * speedMult;
				gameState.ghostState = "patrol";
				gameState.ghostAlertLevel = Math.max(0, gameState.ghostAlertLevel - delta * .3);
				if (ghostHearsNoise) {
					if (isTatya) gameState.showSubtitle("The floor creaked... Tatya whispers: 'Om Phat Swaha...'", 3e3);
					else gameState.showSubtitle("The floor creaked... The ghost heard your footsteps!", 2800);
					this.investigatePosition(playerPos);
					break;
				}
				if (this.hasDirectVision) {
					this.startChase(playerPos);
					break;
				}
				if (this.position.distanceTo(this.targetPosition) < 1.2) {
					this.currentSpeed = 0;
					const headTurn = Math.sin(this.stateTimer * 2) * .6;
					this.tatyaHead.rotation.y = headTurn;
					this.headMesh.rotation.y = headTurn;
					if (this.stateTimer > 2.2) {
						this.stateTimer = 0;
						this.selectNextWaypoint();
					}
				} else {
					this.currentSpeed = this.patrolSpeed * speedMult;
					this.moveToward(this.targetPosition, delta, colliders);
				}
				break;
			case "investigate":
				this.currentSpeed = this.patrolSpeed * 1.1 * speedMult;
				gameState.ghostState = "investigate";
				gameState.ghostAlertLevel = .5;
				if (ghostHearsNoise && distToPlayer < 8) this.targetPosition.copy(playerPos);
				if (this.hasDirectVision) {
					this.startChase(playerPos);
					break;
				}
				this.moveToward(this.targetPosition, delta, colliders);
				if (this.position.distanceTo(this.targetPosition) < 1.4 || this.stateTimer > 6.5) {
					this.state = "search";
					this.stateTimer = 0;
					this.tmpSearchSpot.copy(this.position);
					if (interactives) {
						let bestDist = 11;
						for (const item of interactives) if (item.type === "hiding" && Math.abs(item.position.y - this.position.y) < 2.2) {
							const d = item.position.distanceTo(this.position);
							if (d < bestDist) {
								bestDist = d;
								this.tmpSearchSpot.copy(item.position);
							}
						}
					}
				}
				break;
			case "search": {
				this.currentSpeed = this.patrolSpeed * .65 * speedMult;
				gameState.ghostState = "search";
				gameState.ghostAlertLevel = .45;
				const headTurn = Math.sin(this.stateTimer * 2.8) * .8;
				this.tatyaHead.rotation.y = headTurn;
				this.headMesh.rotation.y = headTurn;
				if (this.tmpSearchSpot.distanceTo(this.position) > 1.8) this.moveToward(this.tmpSearchSpot, delta, colliders);
				else this.currentSpeed = 0;
				if (ghostHearsNoise) {
					this.investigatePosition(playerPos);
					break;
				}
				if (this.hasDirectVision) {
					this.startChase(playerPos);
					break;
				}
				if (this.stateTimer > 5) {
					this.state = "patrol";
					this.stateTimer = 0;
					this.selectNextWaypoint();
				}
				break;
			}
			case "chase": {
				gameState.ghostState = "chase";
				gameState.ghostAlertLevel = 1;
				this.eyesLight.color.set(16711680);
				this.eyesLight.intensity = 1.6;
				if (isPlayerHiding) {
					if (!playerInMantraPlace && horizDist < 1.65 && vertDiff < 1.85) {
						this.sightKillTimer = 0;
						onCatchPlayer();
						return;
					}
					this.sightKillTimer = 0;
					this.state = "search";
					this.stateTimer = 0;
					this.tmpSearchSpot.copy(playerPos);
					this.targetPosition.copy(playerPos);
					soundManager.setMusicMood("tense");
					break;
				}
				if (playerInMantraPlace && isInsideMantraSanctuary(this.position.x, this.position.y, this.position.z, 1.35)) {
					const nowMs = performance.now();
					if (nowMs - this.lastMantraWardTime > 5500) {
						this.lastMantraWardTime = nowMs;
						gameState.showSubtitle(isTatya ? "HOLY MANTRA WARD! Sacred Puja chants block Tatya from entering!" : "HOLY MANTRA WARD! The Ghost cannot cross into the Puja Shrine!", 3800);
					}
					if (this.stateTimer > 2.2) {
						this.state = "patrol";
						this.stateTimer = 0;
						this.selectNextWaypoint();
						soundManager.setMusicMood("explore");
						break;
					}
				}
				if (this.hasDirectVision) {
					this.lastKnownPlayerPos.copy(playerPos);
					if (!playerInMantraPlace) this.stateTimer = 0;
					this.currentSpeed = 4.55 * speedMult;
				} else if (ghostHearsNoise) {
					this.lastKnownPlayerPos.copy(playerPos);
					if (!playerInMantraPlace) this.stateTimer = Math.min(this.stateTimer, 1.5);
					this.currentSpeed = this.chaseSpeed * speedMult;
				} else this.currentSpeed = this.chaseSpeed * speedMult;
				this.moveToward(this.lastKnownPlayerPos, delta, colliders);
				const postHorizDist = Math.hypot(this.position.x - playerPos.x, this.position.z - playerPos.z);
				const postVertDiff = Math.abs(this.position.y + 1.1 - playerPos.y);
				if (!playerInMantraPlace && postHorizDist < closeReachRange && postVertDiff < 1.85 && this.hasUnobstructedReach(playerPos, colliders, postHorizDist)) {
					this.sightKillTimer = 0;
					onCatchPlayer();
					return;
				}
				const distToLastSeen = Math.hypot(this.position.x - this.lastKnownPlayerPos.x, this.position.z - this.lastKnownPlayerPos.z);
				if (!this.hasDirectVision && (this.stateTimer > 6.5 || distToLastSeen < 1 && this.stateTimer > 1.5)) {
					this.state = "search";
					this.stateTimer = 0;
					this.tmpSearchSpot.copy(this.lastKnownPlayerPos);
					soundManager.setMusicMood("explore");
				}
				break;
			}
		}
		if (this.state === "chase") {
			soundManager.setMusicMood("chase");
			soundManager.setHeartbeatRate(135, true);
			gameState.screenGlitchIntensity = Math.min(1, (1 - distToPlayer / 16) * 1.2);
			if (gameState.settings.villainType === "tatya") soundManager.playTatyaVoiceChant(distToPlayer / 14);
		} else if (distToPlayer < 12) {
			soundManager.setMusicMood("tense");
			soundManager.setHeartbeatRate(95, true);
			gameState.screenGlitchIntensity = Math.max(0, (1 - distToPlayer / 12) * .5);
			if (gameState.settings.villainType === "tatya") soundManager.playTatyaVoiceChant(distToPlayer / 14);
		} else {
			soundManager.setHeartbeatRate(70, false);
			gameState.screenGlitchIntensity = 0;
			if (this.state === "patrol") soundManager.setMusicMood("explore");
		}
	}
	hasUnobstructedReach(playerPos, colliders, horizDist) {
		if (horizDist < .45) return true;
		this.tmpRayOrigin.set(this.position.x, this.position.y + 1.35, this.position.z);
		this.tmpToPlayer.set(playerPos.x - this.tmpRayOrigin.x, playerPos.y - .25 - this.tmpRayOrigin.y, playerPos.z - this.tmpRayOrigin.z);
		const rayLen = this.tmpToPlayer.length();
		if (rayLen < .01) return true;
		this.tmpToPlayer.divideScalar(rayLen);
		this.tmpRay.set(this.tmpRayOrigin, this.tmpToPlayer);
		for (const box of colliders) {
			if (box.max.y < this.position.y + .1 || box.min.y > this.position.y + 2.2) continue;
			const intersect = this.tmpRay.intersectBox(box, this.tmpRayHit);
			if (intersect) {
				if (this.tmpRayOrigin.distanceTo(intersect) < rayLen - .15) return false;
			}
		}
		return true;
	}
	checkLineOfSight(playerPos, colliders, dist, isFlashlightOn, isPlayerCrouching) {
		if (Math.abs(playerPos.y - 1.2 - this.position.y) > 2.6) return false;
		let maxVisionDist = 9.5;
		if (isFlashlightOn) maxVisionDist = 14;
		else if (isPlayerCrouching) maxVisionDist = 4.8;
		if (dist > maxVisionDist) return false;
		this.mesh.getWorldDirection(this.tmpGhostDir);
		this.tmpGhostDir.y = 0;
		if (this.tmpGhostDir.lengthSq() > 1e-4) this.tmpGhostDir.normalize();
		this.tmpToPlayer.set(playerPos.x - this.position.x, 0, playerPos.z - this.position.z);
		const horizDist = this.tmpToPlayer.length();
		if (horizDist > .001) this.tmpToPlayer.divideScalar(horizDist);
		const dot = this.tmpGhostDir.dot(this.tmpToPlayer);
		if (horizDist > 2.6 && dot < .25) return false;
		this.tmpRayOrigin.set(this.position.x, this.position.y + 1.45, this.position.z);
		this.tmpToPlayer.set(playerPos.x - this.tmpRayOrigin.x, playerPos.y - .15 - this.tmpRayOrigin.y, playerPos.z - this.tmpRayOrigin.z);
		const eyeDist = this.tmpToPlayer.length();
		if (eyeDist < .01) return true;
		this.tmpToPlayer.divideScalar(eyeDist);
		this.tmpRay.set(this.tmpRayOrigin, this.tmpToPlayer);
		for (const box of colliders) {
			const intersect = this.tmpRay.intersectBox(box, this.tmpRayHit);
			if (intersect) {
				if (this.tmpRayOrigin.distanceTo(intersect) < eyeDist - .35) return false;
			}
		}
		return true;
	}
	investigatePosition(pos) {
		if (this.state === "chase") return;
		this.state = "investigate";
		this.stateTimer = 0;
		this.targetPosition.copy(pos);
		soundManager.setMusicMood("tense");
	}
	startChase(playerPos) {
		if (this.state !== "chase") {
			soundManager.playPuppetScreech();
			soundManager.setMusicMood("chase");
			if (gameState.settings.villainType === "tatya") {
				this.isChantingDialogue = true;
				this.eyesLight.intensity = 1.5;
				soundManager.playTatyaVoiceChant(0, true);
				gameState.showSubtitle("TATYA VINCHOO: 'OM BHAG BHUGE BHAGNI BHAGODARI... BHAG MASE YAUNI OM PHAT SWAHA! AATA MAAZHI SUTKA NAHI... TU MAZHYAT SHINAAR!'", 5500);
			} else gameState.showSubtitle("THE GHOST HAS SEEN YOU! BREAK LINE OF SIGHT!", 3e3);
		}
		this.state = "chase";
		this.stateTimer = 0;
		this.lastKnownPlayerPos.copy(playerPos);
	}
	moveToward(target, delta, colliders) {
		this.tmpMoveDir.copy(target).sub(this.position);
		this.tmpMoveDir.y = 0;
		if (this.tmpMoveDir.length() < .05) return;
		this.tmpMoveDir.normalize();
		let angleDiff = Math.atan2(this.tmpMoveDir.x, this.tmpMoveDir.z) - this.mesh.rotation.y;
		while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
		while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
		this.mesh.rotation.y += angleDiff * (1 - Math.exp(-8 * delta));
		const stepX = this.tmpMoveDir.x * this.currentSpeed * delta;
		const stepZ = this.tmpMoveDir.z * this.currentSpeed * delta;
		const nextX = this.position.x + stepX;
		const nextZ = this.position.z + stepZ;
		if (colliders && colliders.length > 0) {
			const villainRadius = .35;
			this.tmpBoxMin.set(nextX - villainRadius, this.position.y + .1, this.position.z - villainRadius);
			this.tmpBoxMax.set(nextX + villainRadius, this.position.y + 1.8, this.position.z + villainRadius);
			this.tmpBoxX.set(this.tmpBoxMin, this.tmpBoxMax);
			this.tmpBoxMin.set(this.position.x - villainRadius, this.position.y + .1, nextZ - villainRadius);
			this.tmpBoxMax.set(this.position.x + villainRadius, this.position.y + 1.8, nextZ + villainRadius);
			this.tmpBoxZ.set(this.tmpBoxMin, this.tmpBoxMax);
			let collideX = false;
			let collideZ = false;
			for (const box of colliders) {
				if (box.max.y < this.position.y || box.min.y > this.position.y + 2) continue;
				if (box.intersectsBox(this.tmpBoxX)) collideX = true;
				if (box.intersectsBox(this.tmpBoxZ)) collideZ = true;
			}
			if (isInsideMantraSanctuary(nextX, this.position.y, this.position.z, .35)) collideX = true;
			if (isInsideMantraSanctuary(this.position.x, this.position.y, nextZ, .35)) collideZ = true;
			if (!collideX) this.position.x = nextX;
			if (!collideZ) this.position.z = nextZ;
			if (collideX && collideZ) {
				if (this.state === "patrol") this.selectNextWaypoint();
				else {
					const stepMag = this.currentSpeed * delta * .85;
					const sideX = -this.tmpMoveDir.z * this.chaseSteerSign * stepMag;
					const sideZ = this.tmpMoveDir.x * this.chaseSteerSign * stepMag;
					this.tmpBoxMin.set(this.position.x + sideX - villainRadius, this.position.y + .1, this.position.z + sideZ - villainRadius);
					this.tmpBoxMax.set(this.position.x + sideX + villainRadius, this.position.y + 1.8, this.position.z + sideZ + villainRadius);
					this.tmpBoxX.set(this.tmpBoxMin, this.tmpBoxMax);
					let sideBlocked = isInsideMantraSanctuary(this.position.x + sideX, this.position.y, this.position.z + sideZ, .35);
					if (!sideBlocked) for (const box of colliders) {
						if (box.max.y < this.position.y || box.min.y > this.position.y + 2) continue;
						if (box.intersectsBox(this.tmpBoxX)) {
							sideBlocked = true;
							break;
						}
					}
					if (!sideBlocked) {
						this.position.x += sideX;
						this.position.z += sideZ;
					} else this.chaseSteerSign *= -1;
				}
			}
		} else {
			if (!isInsideMantraSanctuary(nextX, this.position.y, this.position.z, .35)) this.position.x = nextX;
			if (!isInsideMantraSanctuary(this.position.x, this.position.y, nextZ, .35)) this.position.z = nextZ;
		}
		const floorY = getMansionFloorHeight(this.position.x, this.position.z, this.position.y);
		this.position.y = MathUtils.damp(this.position.y, floorY, 14, delta);
		this.mesh.position.set(this.position.x, this.position.y, this.position.z);
	}
	stun(duration = 9) {
		this.stunTimer = Math.max(this.stunTimer, duration);
		gameState.villainStunTimer = this.stunTimer;
		this.sightKillTimer = 0;
		this.state = "patrol";
		soundManager.playVillainStunnedGroan();
		soundManager.setMusicMood("explore");
		soundManager.setHeartbeatRate(75, false);
		gameState.notify();
	}
	resetToStart() {
		if (this.waypoints.length > 0) {
			this.position.copy(this.waypoints[0]);
			this.mesh.position.copy(this.position);
			this.targetPosition.copy(this.waypoints[1] || this.waypoints[0]);
		}
		this.mesh.rotation.y = 0;
		this.tatyaHead.rotation.set(0, 0, 0);
		this.tatyaBodyGroup.rotation.set(0, 0, 0);
		this.tatyaBodyGroup.position.set(0, 0, 0);
		this.headMesh.rotation.set(0, 0, 0);
		this.state = "patrol";
		this.stateTimer = 0;
		this.sightKillTimer = 0;
		this.stunTimer = 0;
		gameState.villainStunTimer = 0;
		this.hasDirectVision = false;
		this.currentWaypointIndex = 0;
		this.eyesLight.color.setHex(16716032);
		this.eyesLight.intensity = .85;
		this.isChantingDialogue = false;
		this.lastSpottedDialogueTime = 0;
		this.breakerSabotageTimer = 55 + Math.random() * 35;
	}
};
// src/components/GameCanvas.tsx
var import_jsx_runtime = require_jsx_runtime();
var CLOCK_1_POS = new Vector3(18.5, 1.4, 4.5);
var CLOCK_2_POS = new Vector3(-3.2, 5.5, 2.5);
var GF_BATH_POS = new Vector3(-16.5, 1, 2.8);
var UF_BATH_POS = new Vector3(16.5, 5.5, -5.5);
var FOG_DARK_COLOR = new Color(131846);
var FOG_DARK_CRYPT_COLOR = new Color(67080);
var FOG_LIGHT_COLOR = new Color(10269904);
var FOG_LIGHT_CRYPT_COLOR = new Color(7638179);
var FOG_FLASH_COLOR = new Color(2635085);
var LIGHT_POOL_SIZE = 4;
function configureHouseQuality(houseData, isMobile) {
	for (const light of houseData.flickerLights) {
		light.castShadow = false;
		light.parent?.remove(light);
	}
	if (isMobile || gameState.settings.graphicsQuality !== "high") houseData.root.traverse((obj) => {
		if (obj instanceof PointLight || obj instanceof DirectionalLight) obj.castShadow = false;
	});
}
function syncHouseWithGameState(houseData) {
	for (const item of houseData.interactives) if (item.type === "frame" && (gameState.hasPhotoFrame || gameState.framePlacedOnDoor)) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.id === "key-brass" && gameState.hasBrassKey) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.id === "key-attic" && gameState.hasAtticKey) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "cutters" && gameState.hasBoltCutters) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "gate_key" && gameState.hasGateKey) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "crowbar" && gameState.hasCrowbar) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "bell" && gameState.hasTantricBell) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "fuel_can" && gameState.hasFuelCan) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "car_battery" && gameState.hasCarBattery) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "car_key" && gameState.hasCarKey) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "oars" && gameState.hasBoatOars) {
		item.collected = true;
		item.mesh.visible = false;
	} else if (item.type === "drawer" && item.drawerId && gameState.drawersOpen[item.drawerId]) {
		item.isOpen = true;
		if (item.drawerMesh) {
			if (item.drawerMesh.userData.baseZ === void 0) item.drawerMesh.userData.baseZ = item.drawerMesh.position.z;
			const openZ = item.drawerMesh.userData.baseZ + .42;
			item.drawerMesh.position.z = openZ;
			item.drawerMesh.userData.targetPosZ = openZ;
		}
		item.prompt = `Press E to close ${item.name}`;
	} else if (item.type === "secret_bookcase" && gameState.secretPassageOpen) {
		item.isOpen = true;
		item.mesh.rotation.y = Math.PI / 2;
		item.mesh.userData.targetRotY = Math.PI / 2;
		item.prompt = "Close Revolving Bookshelf [E]";
	} else if (item.type === "escape_boat") {
		if (gameState.cellarBarsPried || gameState.cellarSealBroken) item.action?.();
	} else if (item.type === "door" && item.doorId === "exitDoor" && gameState.exitUnlocked) item.prompt = "Open Grand Exit Door";
}
var GameCanvas = ({ mode, sessionKey, isContinueSession, onCatchPlayer, onInteractiveChange, onSaveProgress }) => {
	const mountRef = (0, import_react.useRef)(null);
	const sceneRef = (0, import_react.useRef)(null);
	const playerRef = (0, import_react.useRef)(null);
	const ghostRef = (0, import_react.useRef)(null);
	const houseDataRef = (0, import_react.useRef)(null);
	const isMobileRef = (0, import_react.useRef)(false);
	const isJumpscaringRef = (0, import_react.useRef)(false);
	const catchTimeoutRef = (0, import_react.useRef)(null);
	const kitchenScaredRef = (0, import_react.useRef)(false);
	const whisperTimerRef = (0, import_react.useRef)(7);
	const creakTimerRef = (0, import_react.useRef)(12);
	const breathingTimerRef = (0, import_react.useRef)(1.2);
	const clockTickTimerRef = (0, import_react.useRef)(1);
	const waterDripTimerRef = (0, import_react.useRef)(3);
	const lastAppliedSessionRef = (0, import_react.useRef)(0);
	const modeRef = (0, import_react.useRef)(mode);
	modeRef.current = mode;
	const callbacksRef = (0, import_react.useRef)({
		onCatchPlayer,
		onInteractiveChange,
		onSaveProgress
	});
	callbacksRef.current = {
		onCatchPlayer,
		onInteractiveChange,
		onSaveProgress
	};
	(0, import_react.useEffect)(() => {
		if (mode !== "playing") {
			isJumpscaringRef.current = false;
			if (catchTimeoutRef.current !== null) {
				clearTimeout(catchTimeoutRef.current);
				catchTimeoutRef.current = null;
			}
			soundManager.stopTatyaTrack();
			callbacksRef.current.onInteractiveChange(null);
			if (document.pointerLockElement) document.exitPointerLock?.();
		} else soundManager.startTatyaTrack();
	}, [mode]);
	(0, import_react.useEffect)(() => {
		if (sessionKey <= 0 || sessionKey === lastAppliedSessionRef.current) return;
		const scene = sceneRef.current;
		const player = playerRef.current;
		const ghost = ghostRef.current;
		if (!scene || !player || !ghost) return;
		isJumpscaringRef.current = false;
		if (catchTimeoutRef.current !== null) {
			clearTimeout(catchTimeoutRef.current);
			catchTimeoutRef.current = null;
		}
		kitchenScaredRef.current = false;
		whisperTimerRef.current = 7;
		if (lastAppliedSessionRef.current > 0 && !isContinueSession && houseDataRef.current) {
			scene.remove(houseDataRef.current.root);
			const freshHouse = buildKalapurHouse();
			configureHouseQuality(freshHouse, isMobileRef.current);
			houseDataRef.current = freshHouse;
			scene.add(freshHouse.root);
		} else if (isContinueSession && houseDataRef.current) syncHouseWithGameState(houseDataRef.current);
		lastAppliedSessionRef.current = sessionKey;
		player.setPosition(gameState.checkpointPos, gameState.checkpointRot);
		ghost.resetToStart();
		ghost.updateVillainModel();
		soundManager.startTatyaTrack();
		soundManager.setMusicMood("explore");
	}, [sessionKey, isContinueSession]);
	(0, import_react.useEffect)(() => {
		const container = mountRef.current;
		if (!container) return;
		const isSoftwareGl = (() => {
			const gl = document.createElement("canvas").getContext("webgl2");
			if (!gl) return true;
			const ext = gl.getExtension("WEBGL_debug_renderer_info");
			const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
			const gpu = String(gl.getParameter(param));
			gl.getExtension("WEBGL_lose_context")?.loseContext();
			return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
		})();
		const isMobile = "ontouchstart" in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024;
		isMobileRef.current = isMobile;
		gameState.isTouchDevice = isMobile;
		const scene = new Scene();
		scene.background = new Color(395280);
		scene.fog = new FogExp2(395280, .0175);
		sceneRef.current = scene;
		const hemiFill = new HemisphereLight(10466520, 2497044, .3);
		scene.add(hemiFill);
		const initW = Math.max(1, container.clientWidth);
		const initH = Math.max(1, container.clientHeight);
		const camera = new PerspectiveCamera(74, initW / initH, .1, 80);
		const renderer = new WebGLRenderer({
			antialias: false,
			powerPreference: "high-performance",
			stencil: false
		});
		renderer.setSize(initW, initH);
		const quality = gameState.settings.graphicsQuality || "smooth90";
		const dprCap = quality === "low" ? .8 : quality === "smooth90" ? isMobile ? .95 : 1.15 : quality === "medium" ? 1.1 : isMobile ? 1.25 : 1.5;
		renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, dprCap));
		renderer.outputColorSpace = SRGBColorSpace;
		renderer.toneMapping = 4;
		renderer.toneMappingExposure = 1.28;
		renderer.shadowMap.enabled = !isSoftwareGl && (quality === "high" || quality === "medium" && !isMobile);
		renderer.shadowMap.type = 1;
		const handleContextLost = (e) => {
			e.preventDefault();
		};
		const handleContextRestored = () => {
			renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
		};
		renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
		renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored);
		container.appendChild(renderer.domElement);
		const pmremGenerator = new PMREMGenerator(renderer);
		const sceneEnvironmentTex = pmremGenerator.fromScene(new RoomEnvironment(), .04).texture;
		pmremGenerator.dispose();
		if (!isMobile && (quality === "high" || quality === "medium")) scene.environment = sceneEnvironmentTex;
		const lightPool = [];
		for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
			const pl = new PointLight(16746547, 0, 10, 1.6);
			scene.add(pl);
			lightPool.push(pl);
		}
		const poolBestDistSq = new Float64Array(LIGHT_POOL_SIZE);
		const poolBestLights = new Array(LIGHT_POOL_SIZE).fill(null);
		const houseData = buildKalapurHouse();
		configureHouseQuality(houseData, isMobile);
		houseDataRef.current = houseData;
		scene.add(houseData.root);
		const ghost = new KalapurGhost(houseData.ghostWaypoints);
		ghostRef.current = ghost;
		scene.add(ghost.mesh);
		const player = new PlayerController(camera, renderer.domElement);
		playerRef.current = player;
		scene.add(camera);
		if (sessionKey > 0) {
			lastAppliedSessionRef.current = sessionKey;
			if (isContinueSession) syncHouseWithGameState(houseData);
			player.setPosition(gameState.checkpointPos, gameState.checkpointRot);
			ghost.resetToStart();
			ghost.updateVillainModel();
			soundManager.startTatyaTrack();
		}
		const rainCount = isMobile ? 450 : 1200;
		const rainGeo = new BufferGeometry();
		const rainPos = new Float32Array(rainCount * 3);
		for (let i = 0; i < rainCount; i++) if (Math.random() < .65) {
			rainPos[i * 3] = (Math.random() - .5) * 25;
			rainPos[i * 3 + 1] = Math.random() * 20;
			rainPos[i * 3 + 2] = 17 + Math.random() * 16;
		} else {
			const side = Math.random() > .5 ? 1 : -1;
			rainPos[i * 3] = (20.5 + Math.random() * 10) * side;
			rainPos[i * 3 + 1] = Math.random() * 20;
			rainPos[i * 3 + 2] = (Math.random() - .5) * 40;
		}
		rainGeo.setAttribute("position", new BufferAttribute(rainPos, 3));
		const rainMat = new PointsMaterial({
			color: 8952234,
			size: .12,
			transparent: true,
			opacity: .65
		});
		const rainParticles = new Points(rainGeo, rainMat);
		scene.add(rainParticles);
		const dustCount = isMobile ? 80 : 200;
		const dustGeo = new BufferGeometry();
		const dustPos = new Float32Array(dustCount * 3);
		for (let i = 0; i < dustCount; i++) {
			dustPos[i * 3] = (Math.random() - .5) * 24;
			dustPos[i * 3 + 1] = Math.random() * 8;
			dustPos[i * 3 + 2] = (Math.random() - .5) * 32;
		}
		dustGeo.setAttribute("position", new BufferAttribute(dustPos, 3));
		const dustMat = new PointsMaterial({
			color: 15522998,
			size: .075,
			transparent: true,
			opacity: .45,
			blending: 2
		});
		const dustParticles = new Points(dustGeo, dustMat);
		scene.add(dustParticles);
		const lightningLight = new DirectionalLight(11189213, 0);
		lightningLight.position.set(10, 30, 20);
		scene.add(lightningLight);
		let nextLightningTime = 8 + Math.random() * 12;
		let lightningDuration = 0;
		const decoyGeo = new SphereGeometry(.11, 8, 8);
		const decoyMat = new MeshStandardMaterial({
			color: 14251782,
			metalness: .85,
			roughness: .25
		});
		const activeDecoys = [];
		const handleThrowDecoy = (ev) => {
			const detail = ev.detail;
			if (!detail) return;
			const mesh = new Mesh(decoyGeo, decoyMat);
			mesh.position.set(detail.origin[0], detail.origin[1], detail.origin[2]);
			scene.add(mesh);
			const vel = new Vector3(detail.dir[0] * 11.5, detail.dir[1] * 11.5 + 2.4, detail.dir[2] * 11.5);
			activeDecoys.push({
				mesh,
				vel,
				landed: false,
				age: 0
			});
		};
		window.addEventListener("kalapur:throwDecoy", handleThrowDecoy);
		const stunFlashLight = new PointLight(16498468, 0, 14, 1.5);
		scene.add(stunFlashLight);
		let stunFlashTimer = 0;
		const handleStunBlast = (ev) => {
			const detail = ev.detail;
			if (!detail) return;
			stunFlashLight.position.set(detail.origin[0], detail.origin[1] + .1, detail.origin[2]);
			stunFlashTimer = .55;
			stunFlashLight.intensity = 9;
			const dist = ghost.position.distanceTo(player.position);
			const vertDiff = Math.abs(ghost.position.y - player.feetY);
			if (dist <= 6.2 && vertDiff <= 3) {
				ghost.stun(9);
				gameState.showSubtitle(`VIBHUTI FLASH! Villain stunned for 9 seconds — RUN! (${gameState.stunCharges} left)`, 4200);
			} else gameState.showSubtitle(`Scattered Sacred Vibhuti Ash — Villain was out of range! (${gameState.stunCharges} left)`, 3e3);
		};
		window.addEventListener("kalapur:stunBlast", handleStunBlast);
		let lastBreakerVisual = null;
		let lastCarBattVisual = null;
		let lastAppliedQuality = null;
		let lastAppliedLighting = null;
		let lastLightingSceneMode = null;
		const applyLightingAndQuality = (q, lightMode, sceneMode) => {
			lastAppliedQuality = q;
			lastAppliedLighting = lightMode;
			lastLightingSceneMode = sceneMode;
			const cap = q === "low" ? .8 : q === "smooth90" ? isMobile ? .95 : 1.15 : q === "medium" ? isMobile ? 1.05 : 1.25 : isMobile ? 1.25 : 1.5;
			renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, cap));
			const shadowsOn = !isSoftwareGl && (q === "high" || q === "medium" && !isMobile);
			renderer.shadowMap.enabled = shadowsOn;
			player.flashlight.castShadow = shadowsOn;
			const activeH = houseDataRef.current || houseData;
			activeH.root.traverse((obj) => {
				if (obj instanceof DirectionalLight) obj.castShadow = shadowsOn && q === "high" && !isMobile;
			});
			const isLightMode = lightMode === "light";
			const isDarkPlaying = !isLightMode && sceneMode === "playing";
			if (isLightMode) {
				scene.environment = !isSoftwareGl ? sceneEnvironmentTex : null;
				scene.background.setHex(8955337);
				hemiFill.color.setHex(16775661);
				hemiFill.groundColor.setHex(13153437);
				hemiFill.intensity = 1.65;
				if (activeH.hemiLight) {
					activeH.hemiLight.color.setHex(16774628);
					activeH.hemiLight.groundColor.setHex(11770498);
					activeH.hemiLight.intensity = 1.25;
				}
				if (activeH.moonLight) {
					activeH.moonLight.color.setHex(16775142);
					activeH.moonLight.intensity = 1.55;
				}
				scene.fog.density = .0042;
				renderer.toneMappingExposure = 1.48;
			} else if (isDarkPlaying) {
				scene.environment = null;
				scene.background.setHex(131846);
				hemiFill.intensity = 0;
				if (activeH.hemiLight) activeH.hemiLight.intensity = 0;
				if (activeH.moonLight) activeH.moonLight.intensity = 0;
				scene.fog.density = .022;
				renderer.toneMappingExposure = 1.28;
			} else {
				scene.environment = !isSoftwareGl && (q === "high" || q === "medium" && !isMobile) ? sceneEnvironmentTex : null;
				scene.background.setHex(395280);
				hemiFill.color.setHex(10466520);
				hemiFill.groundColor.setHex(2497044);
				hemiFill.intensity = .32;
				if (activeH.hemiLight) {
					activeH.hemiLight.color.setHex(2637411);
					activeH.hemiLight.groundColor.setHex(394245);
					activeH.hemiLight.intensity = .4;
				}
				if (activeH.moonLight) {
					activeH.moonLight.color.setHex(5996472);
					activeH.moonLight.intensity = .55;
				}
				scene.fog.density = q === "low" || q === "smooth90" ? .0155 : .0175;
				renderer.toneMappingExposure = q === "low" || q === "smooth90" ? 1.32 : 1.28;
			}
			dustParticles.visible = q === "high" || q === "medium" && !isMobile;
			const rainRatio = q === "low" ? .25 : q === "smooth90" ? .35 : q === "medium" ? .65 : 1;
			rainGeo.setDrawRange(0, Math.floor(rainCount * rainRatio));
		};
		applyLightingAndQuality(quality, gameState.settings.lightingMode || "dark", modeRef.current);
		const menuCam = new PerspectiveCamera(65, initW / initH, .1, 80);
		let menuCamAngle = 0;
		if (!isSoftwareGl) renderer.compile(scene, camera);
		let lastTime = performance.now();
		let frameId = 0;
		let isDisposed = false;
		let lastInteractiveNotified = null;
		const afterDraw = (cb) => {
			const gl = renderer.getContext();
			const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
			gl.flush();
			if (!sync) {
				frameId = window.setTimeout(cb, 16);
				return;
			}
			const poll = () => {
				if (isDisposed) {
					gl.deleteSync(sync);
					return;
				}
				if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.UNSIGNALED) frameId = window.setTimeout(poll, 4);
				else {
					gl.deleteSync(sync);
					frameId = window.setTimeout(cb, 16);
				}
			};
			frameId = window.setTimeout(poll, 4);
		};
		const tick = () => {
			if (isDisposed) return;
			const q = gameState.settings.graphicsQuality || "smooth90";
			const lightingMode = gameState.settings.lightingMode || "dark";
			const currentMode = modeRef.current;
			if (q !== lastAppliedQuality || lightingMode !== lastAppliedLighting || currentMode !== lastLightingSceneMode) applyLightingAndQuality(q, lightingMode, currentMode);
			const now = performance.now();
			const delta = Math.min((now - lastTime) / 1e3, .05);
			lastTime = now;
			const activeHouse = houseDataRef.current || houseData;
			const isLightMode = lightingMode === "light";
			const isDarkPlaying = !isLightMode && currentMode === "playing";
			const activeRainCount = Math.floor(rainCount * (q === "low" ? .25 : q === "smooth90" ? .35 : q === "medium" ? .65 : 1));
			const posAttr = rainGeo.attributes.position;
			const positions = posAttr.array;
			for (let i = 1; i < activeRainCount * 3; i += 3) {
				positions[i] -= delta * 22;
				if (positions[i] < 0) positions[i] = 24 + Math.random() * 2;
			}
			posAttr.needsUpdate = true;
			if (dustParticles.visible) {
				const dPosAttr = dustGeo.attributes.position;
				const dPos = dPosAttr.array;
				const refPx = player.position.x;
				const refPz = player.position.z;
				for (let i = 0; i < dustCount; i++) {
					const idx = i * 3;
					dPos[idx + 1] -= delta * .12;
					dPos[idx] += Math.sin(now * .001 + i) * delta * .08;
					if (dPos[idx + 1] < .1) {
						dPos[idx + 1] = 7.5;
						dPos[idx] = refPx + (Math.random() - .5) * 16;
						dPos[idx + 2] = refPz + (Math.random() - .5) * 16;
					}
				}
				dPosAttr.needsUpdate = true;
			}
			if (activeHouse.pendulums) for (const p of activeHouse.pendulums) p.rotation.z = Math.sin(now * .0028) * .28;
			if (activeHouse.mandalaMesh) activeHouse.mandalaMesh.rotation.z += delta * .22;
			if (activeHouse.glintRings && q !== "low") {
				const pulse = .88 + Math.sin(now * .004) * .14;
				for (const gr of activeHouse.glintRings) if (gr.parent && gr.parent.visible) {
					gr.rotation.z += delta * 1.4;
					gr.scale.set(pulse, pulse, 1);
				}
			}
			if (activeHouse.waterStreams) {
				for (const ws of activeHouse.waterStreams) if (ws.visible) {
					ws.scale.x = .85 + Math.sin(now * .02) * .15;
					ws.scale.z = .85 + Math.cos(now * .02) * .15;
				}
			}
			const baseFog = isLightMode ? player.position.y < -.8 ? FOG_LIGHT_CRYPT_COLOR : FOG_LIGHT_COLOR : player.position.y < -.8 ? FOG_DARK_CRYPT_COLOR : FOG_DARK_COLOR;
			nextLightningTime -= delta;
			if (nextLightningTime <= 0) {
				lightningDuration = isLightMode || isDarkPlaying ? 0 : .45;
				nextLightningTime = 10 + Math.random() * 16;
				if (!isLightMode) soundManager.playThunder(.7 + Math.random() * .3);
			}
			if (lightningDuration > 0 && !isLightMode && !isDarkPlaying) {
				lightningDuration = Math.max(0, lightningDuration - delta);
				const flashFactor = lightningDuration / .45 * (Math.random() > .35 ? 1 : .25);
				lightningLight.intensity = flashFactor * 4.5;
				scene.fog.color.copy(baseFog).lerp(FOG_FLASH_COLOR, flashFactor);
			} else {
				lightningLight.intensity = 0;
				scene.fog.color.copy(baseFog);
			}
			if (stunFlashTimer > 0) {
				stunFlashTimer = Math.max(0, stunFlashTimer - delta);
				stunFlashLight.intensity = stunFlashTimer / .55 * 9;
			} else stunFlashLight.intensity = 0;
			const powerOn = gameState.breakerPowerOn;
			if (lastBreakerVisual !== powerOn) {
				lastBreakerVisual = powerOn;
				if (activeHouse.breakerLedMesh) activeHouse.breakerLedMesh.material.color.setHex(powerOn ? 2278750 : 15680580);
			}
			if (isDarkPlaying) for (let i = 0; i < LIGHT_POOL_SIZE; i++) lightPool[i].intensity = 0;
			else {
				const refCamPos = currentMode === "playing" ? player.position : menuCam.position;
				const maxLightDistSq = isLightMode ? 784 : q === "low" ? 196 : q === "smooth90" ? 289 : q === "medium" ? 324 : 441;
				const poolSlots = isLightMode ? LIGHT_POOL_SIZE : q === "low" ? 2 : q === "smooth90" ? 3 : LIGHT_POOL_SIZE;
				for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
					poolBestDistSq[i] = maxLightDistSq;
					poolBestLights[i] = null;
				}
				for (const light of activeHouse.flickerLights) {
					if (!isLightMode && light.userData.switchedOff) continue;
					const ldx = light.position.x - refCamPos.x;
					const ldy = light.position.y - refCamPos.y;
					const ldz = light.position.z - refCamPos.z;
					const distSq = ldx * ldx + ldy * ldy + ldz * ldz;
					if (distSq >= poolBestDistSq[poolSlots - 1]) continue;
					let insertAt = poolSlots - 1;
					while (insertAt > 0 && distSq < poolBestDistSq[insertAt - 1]) {
						poolBestDistSq[insertAt] = poolBestDistSq[insertAt - 1];
						poolBestLights[insertAt] = poolBestLights[insertAt - 1];
						insertAt--;
					}
					poolBestDistSq[insertAt] = distSq;
					poolBestLights[insertAt] = light;
				}
				for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
					const dst = lightPool[i];
					const src = i < poolSlots ? poolBestLights[i] : null;
					if (!src) {
						dst.intensity = 0;
						continue;
					}
					dst.position.copy(src.position);
					dst.color.copy(src.color);
					dst.distance = isLightMode ? src.distance * 1.55 : src.distance;
					if (isLightMode) dst.intensity = (src.userData.baseIntensity || 1.2) * 2.2;
					else if (!powerOn) dst.intensity = .08;
					else dst.intensity = (src.userData.baseIntensity || 1.1) * (.85 + Math.sin(now * .008 + src.position.x) * .16);
				}
			}
			const carBattOn = gameState.carBatteryInstalled;
			if (lastCarBattVisual !== carBattOn) {
				lastCarBattVisual = carBattOn;
				if (activeHouse.carHeadlights) for (const hl of activeHouse.carHeadlights) {
					hl.visible = carBattOn;
					hl.intensity = carBattOn ? 4.8 : 0;
				}
				if (activeHouse.carHeadlightBulbs) for (const bulb of activeHouse.carHeadlightBulbs) bulb.material.color.setHex(carBattOn ? 16707722 : 3359061);
			}
			if (activeHouse.placedFrameMesh) activeHouse.placedFrameMesh.visible = gameState.framePlacedOnDoor;
			if (activeHouse.frameMountMesh) activeHouse.frameMountMesh.visible = !gameState.framePlacedOnDoor;
			if (activeHouse.gateChainMesh) activeHouse.gateChainMesh.visible = !gameState.gateChainsCut;
			if (activeHouse.gatePadlockMesh) activeHouse.gatePadlockMesh.visible = !gameState.gatePadlockUnlocked;
			if (currentMode === "menu") {
				menuCamAngle += delta * .08;
				menuCam.position.set(Math.sin(menuCamAngle) * 14, 4.5 + Math.sin(menuCamAngle * .5) * .8, 20 + Math.cos(menuCamAngle) * 6);
				menuCam.lookAt(0, 2.5, 12);
				renderer.render(scene, menuCam);
			} else if (currentMode === "playing") {
				if (!isJumpscaringRef.current && !gameState.isDayTransitioning && !gameState.isGameOver && !gameState.isVictory) {
					const inKitchen = player.position.x < -8 && player.position.z > 6;
					const inSanctum = player.position.z < -8;
					soundManager.setTatyaTrackVolume(inKitchen || inSanctum ? .95 : .65);
					if (activeHouse.rockingChair) activeHouse.rockingChair.rotation.x = Math.sin(now * .0025) * .12;
					clockTickTimerRef.current -= delta;
					if (clockTickTimerRef.current <= 0) {
						clockTickTimerRef.current = 1;
						const dClock1 = player.position.distanceTo(CLOCK_1_POS);
						const dClock2 = player.position.distanceTo(CLOCK_2_POS);
						if (Math.min(dClock1, dClock2) < 12) {
							const pan = dClock1 < dClock2 ? Math.max(-1, Math.min(1, (CLOCK_1_POS.x - player.position.x) / 10)) : Math.max(-1, Math.min(1, (CLOCK_2_POS.x - player.position.x) / 10));
							soundManager.playClockTick(pan);
						}
					}
					waterDripTimerRef.current -= delta;
					if (waterDripTimerRef.current <= 0) {
						waterDripTimerRef.current = 4 + Math.random() * 6;
						const dGfBath = player.position.distanceTo(GF_BATH_POS);
						const dUfBath = player.position.distanceTo(UF_BATH_POS);
						if (dGfBath < 10) soundManager.playWaterDrip(Math.max(-1, Math.min(1, (GF_BATH_POS.x - player.position.x) / 8)));
						else if (dUfBath < 10) soundManager.playWaterDrip(Math.max(-1, Math.min(1, (UF_BATH_POS.x - player.position.x) / 8)));
					}
					if (!kitchenScaredRef.current && inKitchen) {
						kitchenScaredRef.current = true;
						soundManager.playKitchenCrash();
						gameState.screenGlitchIntensity = .9;
						gameState.showSubtitle("A heavy brass vessel crashed to the floor in the kitchen! Something is here...", 4200);
						setTimeout(() => {
							gameState.screenGlitchIntensity = 0;
						}, 600);
					}
					whisperTimerRef.current -= delta;
					if (whisperTimerRef.current <= 0) {
						whisperTimerRef.current = 9 + Math.random() * 14;
						if (ghost.position.distanceTo(player.position) < 16) {
							const pan = Math.max(-1, Math.min(1, (ghost.position.x - player.position.x) / 10));
							if (gameState.settings.villainType === "tatya" && Math.random() > .35) {
								soundManager.playPuppetGiggle(pan);
								gameState.showSubtitle("A sinister wooden giggle echoes in the dark...", 2800);
							} else {
								soundManager.playTantricWhisper(pan);
								gameState.showSubtitle("A chilling whisper mutters: 'Om Phat Swaha...'", 3e3);
							}
						}
					}
					creakTimerRef.current -= delta;
					if (creakTimerRef.current <= 0) {
						creakTimerRef.current = 14 + Math.random() * 14;
						soundManager.playPhantomCreak((Math.random() - .5) * 1.6);
					}
					breathingTimerRef.current -= delta;
					if (breathingTimerRef.current <= 0) {
						const ghostClose = gameState.ghostState === "chase" && gameState.ghostDistance < 9;
						const winded = gameState.stamina < 18;
						if (ghostClose || winded) {
							breathingTimerRef.current = ghostClose ? .72 : 1.05;
							soundManager.playHeavyBreathing(ghostClose ? .9 : .45);
						} else breathingTimerRef.current = .6;
					}
					for (let i = activeDecoys.length - 1; i >= 0; i--) {
						const dec = activeDecoys[i];
						dec.age += delta;
						if (!dec.landed) {
							dec.vel.y -= 18 * delta;
							dec.mesh.position.addScaledVector(dec.vel, delta);
							dec.mesh.rotation.x += delta * 10;
							dec.mesh.rotation.z += delta * 8;
							const floorY = getMansionFloorHeight(dec.mesh.position.x, dec.mesh.position.z, Math.max(-3, dec.mesh.position.y - .1));
							if (dec.mesh.position.y <= floorY + .1 || dec.age > 1.8) {
								dec.landed = true;
								dec.age = 0;
								dec.mesh.position.y = floorY + .1;
								soundManager.playDecoyThrowClang();
								if (ghost.position.distanceTo(dec.mesh.position) < 26) {
									ghost.investigatePosition(dec.mesh.position);
									gameState.showSubtitle("CLANG! The Brass Lota echoed — Villain is investigating the sound!", 3200);
								}
							}
						} else if (dec.age > 3.2) {
							scene.remove(dec.mesh);
							activeDecoys.splice(i, 1);
						}
					}
					for (const item of activeHouse.interactives) {
						if (item.mesh.userData.targetRotY !== void 0) {
							const targetY = item.mesh.userData.targetRotY;
							if (Math.abs(item.mesh.rotation.y - targetY) > .002) item.mesh.rotation.y = MathUtils.damp(item.mesh.rotation.y, targetY, 12, delta);
							else item.mesh.rotation.y = targetY;
						}
						if (item.drawerMesh && item.drawerMesh.userData.targetPosZ !== void 0) {
							const targetZ = item.drawerMesh.userData.targetPosZ;
							if (Math.abs(item.drawerMesh.position.z - targetZ) > .001) item.drawerMesh.position.z = MathUtils.damp(item.drawerMesh.position.z, targetZ, 14, delta);
							else item.drawerMesh.position.z = targetZ;
						}
					}
					const playerFloorColliders = getFloorColliders(activeHouse.colliderBuckets, player.feetY, activeHouse.colliders);
					player.update(delta, playerFloorColliders, activeHouse.interactives);
					if (player.currentInteractive !== lastInteractiveNotified) {
						lastInteractiveNotified = player.currentInteractive;
						callbacksRef.current.onInteractiveChange(player.currentInteractive);
					}
					const ghostFloorColliders = getFloorColliders(activeHouse.colliderBuckets, ghost.position.y, activeHouse.colliders);
					ghost.update(delta, player.position, gameState.isHiding !== null, gameState.isSprinting, gameState.isCrouching, player.isMoving, gameState.flashlightOn, ghostFloorColliders, () => {
						isJumpscaringRef.current = true;
						soundManager.playTatyaCurseStrike();
						gameState.screenGlitchIntensity = 1;
						const villainName = gameState.settings.villainType === "tatya" ? "TATYA VINCHOO" : "THE KALAPUR GHOST";
						gameState.showSubtitle(`${villainName} CURSE STRUCK! "OM PHAT SWAHA!"`, 4e3);
						const targetLookY = gameState.settings.villainType === "tatya" ? 1.8 : 2.4;
						player.camera.lookAt(ghost.position.x, ghost.position.y + targetLookY, ghost.position.z);
						if (catchTimeoutRef.current !== null) clearTimeout(catchTimeoutRef.current);
						catchTimeoutRef.current = window.setTimeout(() => {
							catchTimeoutRef.current = null;
							isJumpscaringRef.current = false;
							gameState.screenGlitchIntensity = 0;
							if (modeRef.current !== "playing") return;
							const isAlive = gameState.advanceDay();
							callbacksRef.current.onCatchPlayer();
							if (!isAlive) {
								soundManager.stopTatyaTrack();
								gameState.isGameOver = true;
								gameState.notify();
							} else {
								player.setPosition([
									0,
									1.6,
									12
								], 0);
								ghost.resetToStart();
								soundManager.setMusicMood("explore");
							}
						}, 2200);
					}, activeHouse.interactives);
				}
				ghost.updateVillainModel();
				renderer.render(scene, camera);
			} else if (currentMode === "ending") {
				menuCamAngle += delta * .05;
				menuCam.position.set(0, 3 + menuCamAngle * .5, 26 + menuCamAngle * 2);
				menuCam.lookAt(0, 2, 16);
				renderer.render(scene, menuCam);
			}
			if (isSoftwareGl) afterDraw(tick);
			else frameId = requestAnimationFrame(tick);
		};
		if (isSoftwareGl) afterDraw(tick);
		else frameId = requestAnimationFrame(tick);
		const handleResize = () => {
			if (!container) return;
			const w = Math.max(1, container.clientWidth);
			const h = Math.max(1, container.clientHeight);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			menuCam.aspect = w / h;
			menuCam.updateProjectionMatrix();
			renderer.setSize(w, h);
		};
		window.addEventListener("resize", handleResize);
		window.addEventListener("orientationchange", handleResize);
		const handleEscaped = () => {
			callbacksRef.current.onSaveProgress();
		};
		window.addEventListener("kalapur:escaped", handleEscaped);
		return () => {
			isDisposed = true;
			cancelAnimationFrame(frameId);
			clearTimeout(frameId);
			if (catchTimeoutRef.current !== null) clearTimeout(catchTimeoutRef.current);
			window.removeEventListener("resize", handleResize);
			window.removeEventListener("orientationchange", handleResize);
			window.removeEventListener("kalapur:escaped", handleEscaped);
			window.removeEventListener("kalapur:throwDecoy", handleThrowDecoy);
			window.removeEventListener("kalapur:stunBlast", handleStunBlast);
			decoyGeo.dispose();
			decoyMat.dispose();
			sceneEnvironmentTex.dispose();
			renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
			renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestored);
			player.dispose();
			soundManager.stopTatyaTrack();
			renderer.dispose();
			if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: mountRef,
		className: "absolute inset-0 w-full h-full overflow-hidden"
	});
};
export { GameCanvas };
