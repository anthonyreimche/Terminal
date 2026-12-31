function e(e, t, n) {
	let r = { run: (e) => t.run(e) }, i = () => {
		e.list().some((e) => e.extensionId === "safelight.devtools") ? n.safelightTerminal = r : delete n.safelightTerminal;
	}, a = e.subscribe(i);
	return i(), () => {
		a(), delete n.safelightTerminal;
	};
}
//#endregion
//#region src/words.ts
function t(e) {
	let t = [], n = "", r = !1, i = null;
	for (let a = 0; a < e.length; a++) {
		let o = e[a];
		i === "'" ? o === "'" ? i = null : n += o : o === "\\" && a + 1 < e.length ? (n += e[++a], r = !0) : i === "\"" ? o === "\"" ? i = null : n += o : o === "'" || o === "\"" ? (i = o, r = !0) : /\s/.test(o) ? (r && t.push(n), n = "", r = !1) : (n += o, r = !0);
	}
	if (i) throw Error(`Unclosed ${i} quote`);
	return r && t.push(n), t;
}
var n = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/s, r = /^--([A-Za-z][A-Za-z0-9-]*)$/;
function i(e) {
	let t = {
		positional: [],
		named: {},
		flags: []
	};
	for (let i of e) {
		let e = n.exec(i), a = r.exec(i);
		e ? t.named[e[1]] = e[2] : a ? t.flags.push(a[1]) : t.positional.push(i);
	}
	return t;
}
var a = /^[A-Za-z_][A-Za-z0-9_]*$/, o = /^[a-z][A-Za-z0-9]*$/, s = new Set("c lin src srcUv vUv uv main luma srgbToLinear linearToSrgb linearToSrgbU rgb2hsl hsl2rgb attribute const uniform varying layout centroid flat smooth break continue do for while switch case default if else in out inout float int uint void bool true false invariant discard return struct precision lowp mediump highp vec2 vec3 vec4 ivec2 ivec3 ivec4 uvec2 uvec3 uvec4 bvec2 bvec3 bvec4 mat2 mat3 mat4 sampler2D sampler3D samplerCube radians degrees sin cos tan asin acos atan sinh cosh tanh pow exp log exp2 log2 sqrt inversesqrt abs sign floor trunc round roundEven ceil fract mod modf min max clamp mix step smoothstep isnan isinf length distance dot cross normalize faceforward reflect refract matrixCompMult outerProduct transpose determinant inverse lessThan lessThanEqual greaterThan greaterThanEqual equal notEqual any all not texture textureLod texelFetch textureSize dFdx dFdy fwidth".split(" "));
function c(e) {
	let t = e.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
	return t && t.length <= 40 ? t : null;
}
function l(e, t) {
	let n = [], r = [], i = "display", a = e.split(/\r?\n/);
	for (let e = 0; e < a.length; e++) {
		let o = a[e].trim();
		if (o === "") continue;
		if (!o.startsWith("//")) break;
		let s = /^\/\/\s*@(\S+)\s*(.*)$/.exec(o);
		if (!s) continue;
		let c = (t) => r.push({
			line: e + 1,
			message: t
		}), [, l, d] = s;
		if (l === "phase") t === "glsl" ? d.trim() === "scene" || d.trim() === "display" ? i = d.trim() : c("phase must be scene or display") : c("@phase is for GLSL effects");
		else if (l === "param") {
			let e = u(d, n, t);
			typeof e == "string" ? c(e) : n.length >= 16 ? c("at most 16 params") : n.push(e);
		} else c(`unknown directive @${l}`);
	}
	return r.length ? {
		ok: !1,
		errors: r
	} : {
		ok: !0,
		phase: i,
		params: n
	};
}
function u(e, n, r) {
	let i;
	try {
		i = t(e);
	} catch (e) {
		return e.message;
	}
	let [c, l, ...u] = i;
	if (!c || !a.test(c)) return `"${c ?? ""}" isn't a name`;
	if (/^(fx_|gl_)/.test(c)) return "names starting fx_ or gl_ are reserved";
	if (r === "glsl" && s.has(c)) return `"${c}" is a GLSL name; pick another`;
	if (r === "glsl" && !o.test(c)) return "a GLSL param's name is letters and digits, starting with a small letter";
	if (n.some((e) => e.key === c)) return `"${c}" is declared twice`;
	if (l === "bool") {
		let [e, ...t] = u;
		return e === void 0 ? "needs a default" : e !== "true" && e !== "false" ? "a bool's default is true or false" : {
			key: c,
			type: l,
			default: e === "true",
			label: t.join(" ") || c
		};
	}
	if (l !== "float" && l !== "int") return "type must be float, int or bool";
	let f = [];
	for (; f.length < 3 && u.length && d(u[0]);) f.push(Number(u.shift()));
	let p = u.join(" ") || c;
	if (f.length === 0) return "needs a default";
	if (f.length === 2) return "give min, max and default, or only a default";
	if (l === "int" && !f.every(Number.isInteger)) return "an int's values must be whole numbers";
	if (f.length === 1) return {
		key: c,
		type: l,
		default: f[0],
		label: p
	};
	let [m, h, g] = f;
	return m < h ? g < m || g > h ? `default must be within ${m} to ${h}` : {
		key: c,
		type: l,
		min: m,
		max: h,
		default: g,
		label: p
	} : "min must be below max";
}
function d(e) {
	return e.trim() !== "" && Number.isFinite(Number(e));
}
function f(e, t) {
	let n = {}, r = [];
	for (let n of Object.keys(t)) e.some((e) => e.key === n) || r.push(`unknown param "${n}"`);
	for (let i of e) {
		let e = t[i.key];
		if (e === void 0) n[i.key] = i.default;
		else if (i.type === "bool") e === "true" || e === "false" ? n[i.key] = e === "true" : r.push(`${i.key} must be true or false`);
		else if (!d(e)) r.push(`${i.key} must be a number`);
		else {
			let t = Number(e);
			i.type === "int" && (t = Math.round(t)), i.min !== void 0 && (t = Math.max(i.min, t)), i.max !== void 0 && (t = Math.min(i.max, t)), n[i.key] = t;
		}
	}
	return r.length ? {
		ok: !1,
		errors: r
	} : {
		ok: !0,
		values: n
	};
}
//#endregion
//#region src/endpoints/endpoint.ts
function p(e, t) {
	return {
		name: e,
		slug: c(e) ?? "",
		url: t,
		method: "POST",
		send: "multipart",
		field: "image",
		format: "image/jpeg",
		longEdge: 2048,
		quality: .92,
		fields: {},
		headers: {},
		auth: {
			header: "Authorization",
			prefix: "Bearer "
		},
		reply: "image",
		path: ""
	};
}
var m = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/, h = (e, t) => e.replace(/\{(\w+)\}/g, (e, n) => t?.[n] === void 0 ? e : String(t[n]));
function g(e, t = h) {
	let n = [];
	e.slug || n.push(t("Give the endpoint a name with letters or digits")), /^https?:\/\/[^/\s]+/i.test(e.url.trim()) || n.push(t("The address must start with http:// or https://")), !e.field.trim() && e.send !== "body" && n.push(t("Name the field the image goes in")), e.reply === "json" && !e.path.trim() && n.push(t("Say where the image is in the JSON answer"));
	for (let r of [...Object.keys(e.headers), ...e.auth ? [e.auth.header] : []]) m.test(r) || n.push(t("\"{name}\" isn't a header name", { name: r }));
	e.longEdge !== null && !(Number.isInteger(e.longEdge) && e.longEdge >= 16) && n.push(t("The size must be 16 px or more"));
	for (let r of [e.field, ...Object.keys(e.fields)]) v(r) && n.push(t("\"{path}\" can't name __proto__, constructor or prototype", { path: r }));
	return n;
}
var _ = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]), v = (e) => e.split(".").some((e) => _.has(e)), y = /\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g;
function b(e, t) {
	let n = [], r = e.replace(y, (e, r) => Object.hasOwn(t, r) ? t[r] : (n.includes(r) || n.push(r), e));
	return n.length ? {
		ok: !1,
		missing: n
	} : {
		ok: !0,
		text: r
	};
}
function x(e, t, n, r) {
	let i = [], a = (e, t = !1) => {
		let r = b(e, t ? S(n) : n);
		if (r.ok) return r.text;
		for (let e of r.missing) i.includes(e) || i.push(e);
		return e;
	}, o = a(e.url.trim(), !0), s = Object.entries(e.fields).map(([e, t]) => [e, a(t)]), c = {};
	for (let [t, n] of Object.entries(e.headers)) c[t] = a(n);
	if (i.length) return {
		ok: !1,
		error: `Give a value for ${i.join(", ")} (e.g. ${i[0]}=…)`
	};
	if (e.auth && !r) return {
		ok: !1,
		error: `No key for ${e.name}. Set one with: api key ${e.slug}`
	};
	if (e.send !== "multipart" && e.send !== "body" && [e.field, ...s.map(([e]) => e)].some(v)) return {
		ok: !1,
		error: "A JSON key can't name __proto__, constructor or prototype"
	};
	let l;
	if (e.send === "body") w(c, "Content-Type") || (c["Content-Type"] = t.type), l = t.bytes;
	else if (e.send === "multipart") {
		let r = `----SafelightTerminal${ee()}`;
		T(c, "Content-Type", `multipart/form-data; boundary=${r}`), l = E(r, s, e.field, O(n.filename, t.type), t);
	} else {
		let n = {};
		for (let [e, t] of s) A(n, e, t);
		let r = te(t.bytes);
		A(n, e.field, e.send === "json-data-url" ? `data:${t.type};base64,${r}` : r), T(c, "Content-Type", "application/json"), l = JSON.stringify(n);
	}
	return e.auth && r && T(c, e.auth.header, `${e.auth.prefix}${r}`), {
		ok: !0,
		url: o,
		init: {
			method: e.method,
			headers: c,
			body: l
		}
	};
}
function S(e) {
	return Object.fromEntries(Object.entries(e).map(([e, t]) => [e, encodeURIComponent(t)]));
}
var C = (e, t) => e.toLowerCase() === t.toLowerCase();
function w(e, t) {
	return Object.keys(e).some((e) => C(e, t));
}
function T(e, t, n) {
	for (let n of Object.keys(e)) C(n, t) && delete e[n];
	e[t] = n;
}
function E(e, t, n, r, i) {
	let a = new TextEncoder(), o = "";
	for (let [n, r] of t) o += `--${e}\r\nContent-Disposition: form-data; name="${D(n)}"\r\n\r\n${r}\r\n`;
	o += `--${e}\r\nContent-Disposition: form-data; name="${D(n)}"; filename="${D(r)}"\r\nContent-Type: ${i.type}\r\n\r\n`;
	let s = [
		a.encode(o),
		i.bytes,
		a.encode(`\r\n--${e}--\r\n`)
	], c = new Uint8Array(s.reduce((e, t) => e + t.length, 0)), l = 0;
	for (let e of s) c.set(e, l), l += e.length;
	return c;
}
function D(e) {
	return e.replace(/["\r\n\\]/g, "_");
}
function O(e, t) {
	return `${(e ?? "photo").replace(/\.[^./\\]*$/, "") || "photo"}.${k(t)}`;
}
function k(e) {
	switch (e) {
		case "image/jpeg": return "jpg";
		case "image/webp": return "webp";
		case "image/tiff": return "tif";
		case "image/avif": return "avif";
		case "image/gif": return "gif";
		default: return "png";
	}
}
function A(e, t, n) {
	let r = t.split("."), i = e;
	for (let e of r.slice(0, -1)) {
		let t = i[e];
		i = i[e] = typeof t == "object" && t ? t : {};
	}
	i[r[r.length - 1]] = n;
}
function ee() {
	let e = /* @__PURE__ */ new Uint8Array(12);
	return crypto.getRandomValues(e), [...e].map((e) => e.toString(16).padStart(2, "0")).join("");
}
function te(e) {
	let t = "";
	for (let n = 0; n < e.length; n += 32768) t += String.fromCharCode(...e.subarray(n, n + 32768));
	return btoa(t);
}
function ne(e) {
	try {
		let t = atob(e.replace(/\s+/g, "")), n = new Uint8Array(t.length);
		for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
		return n;
	} catch {
		return null;
	}
}
function re(e) {
	let t = (t, ...n) => n.every((n, r) => e[t + r] === n), n = (e, n) => t(e, ...[...n].map((e) => e.charCodeAt(0)));
	return t(0, 137, 80, 78, 71) ? "image/png" : t(0, 255, 216, 255) ? "image/jpeg" : n(0, "RIFF") && n(8, "WEBP") ? "image/webp" : n(0, "GIF8") ? "image/gif" : t(0, 73, 73, 42, 0) || t(0, 77, 77, 0, 42) ? "image/tiff" : n(4, "ftypavif") || n(4, "ftypavis") ? "image/avif" : null;
}
var ie = 300;
async function ae(e, t) {
	if (!t.ok) {
		let e = (await t.text().catch(() => "")).trim(), n = e.length > ie ? `${e.slice(0, ie)}…` : e;
		return {
			kind: "error",
			error: `The service answered ${`${t.status}${t.statusText ? ` ${t.statusText}` : ""}`}${n ? `: ${n}` : ""}`
		};
	}
	let n = (t.headers.get("Content-Type") ?? "").split(";")[0].trim().toLowerCase();
	if (e.reply === "image") return j(new Uint8Array(await t.arrayBuffer()), n);
	let r;
	try {
		r = await t.json();
	} catch {
		return {
			kind: "error",
			error: "The answer isn't JSON"
		};
	}
	let i = e.path.trim(), a = i.split(".").reduce((e, t) => typeof e == "object" && e && Object.hasOwn(e, t) ? e[t] : void 0, r);
	if (typeof a != "string" || !a) return {
		kind: "error",
		error: `The answer has no text at ${i}`
	};
	if (/^https?:\/\//i.test(a)) return {
		kind: "url",
		url: a
	};
	let o = /^data:([^;,]+)(?:;[^,]*)?;base64,(.*)$/s.exec(a), s = ne(o ? o[2] : a);
	return s ? j(s, o ? o[1].toLowerCase() : "") : {
		kind: "error",
		error: `The text at ${i} is neither an address nor base64`
	};
}
function j(e, t) {
	let n = re(e);
	return n ? {
		kind: "image",
		bytes: e,
		type: n
	} : {
		kind: "error",
		error: `The answer isn't an image${t ? ` (${t})` : ""}`
	};
}
var M = {
	glsl: {
		id: "glsl",
		label: "GLSL",
		live: !0,
		unavailable: null,
		template: "// A live effect: this runs for every pixel, every frame.\n// c is the colour, display-encoded (0 to 1, values past 1 kept).\n// Write @phase scene above the params to get linear light instead.\n// Helpers: luma(c), srgbToLinear(c), linearToSrgb(c).\n// @param warmth float -1 1 0.2 Warmth\nc *= vec3(1.0 + 0.1 * warmth, 1.0, 1.0 - 0.1 * warmth);\n"
	},
	js: {
		id: "js",
		label: "JavaScript",
		live: !1,
		unavailable: null,
		template: "// Runs once on each photo and imports the result as a new photo.\n// image.data holds RGBA floats, rows from the top, display-encoded 0 to 1.\n// Helpers: clamp, lerp, luma, toLinear, toSrgb, createImage(w, h),\n// progress(fraction), log(...values).\n// @param levels int 2 16 4 Levels\nfunction effect(image, params) {\n  const n = params.levels - 1;\n  const d = image.data;\n  for (let i = 0; i < d.length; i += 4) {\n    d[i] = Math.round(d[i] * n) / n;\n    d[i + 1] = Math.round(d[i + 1] * n) / n;\n    d[i + 2] = Math.round(d[i + 2] * n) / n;\n  }\n  return image;\n}\n"
	},
	gmic: {
		id: "gmic",
		label: "G'MIC",
		live: !1,
		unavailable: "G'MIC effects need the G'MIC extension: install it, turn it on and set it up in its panel.",
		template: "# Runs once on each photo and imports the result as a new photo.\n# Each line is G'MIC words (gmic.eu/reference), run on the photo in turn.\n# #@gui lines give it settings, read here as $1, $2 and on.\n#@gui : Radius = float(2,0,20)\n#@gui : Sharpen = float(40,0,200)\nblur $1\nsharpen $2\n"
	}
};
function oe(e) {
	return e === "glsl" || e === "js" || e === "gmic";
}
//#endregion
//#region src/ids.ts
var N = "terminal", P = `${N}.panel`, F = `${N}.effects`, se = `${N}.toggle`, ce = "Ctrl+`", I = "fx_amount";
function L(e) {
	return `${N}.fx.${e}`;
}
function le(e, t) {
	let n = t.phase === "scene" ? "lin" : "c", r = [
		`if (${I} > 0.0) {`,
		`vec3 fx_in = ${n};`,
		"vec3 fx_out;",
		"{",
		"vec3 c = fx_in;",
		e.source,
		"fx_out = c;",
		"}",
		`${n} = mix(fx_in, fx_out, ${I});`,
		"}"
	].join("\n"), i = [{
		key: I,
		glslType: "float",
		default: 0,
		range: {
			min: 0,
			max: 1,
			step: .01
		},
		label: "Amount"
	}, ...t.params.map((e) => {
		if (e.type === "bool") return {
			key: e.key,
			glslType: "bool",
			default: e.default,
			label: e.label
		};
		let t = e.min !== void 0 && e.max !== void 0 ? { range: {
			min: e.min,
			max: e.max
		} } : {};
		return {
			key: e.key,
			glslType: e.type,
			default: e.default,
			...t,
			label: e.label
		};
	})];
	return {
		id: L(e.slug),
		name: e.name,
		...t.phase === "scene" ? { phase: "scene-linear" } : {
			phase: "display-adjust",
			space: { encoding: "perceptual" }
		},
		presetScope: "global",
		dormantWhen: { [I]: 0 },
		uniforms: i,
		glsl: r
	};
}
function ue(e) {
	let t = [];
	return de(e).split("\n").forEach((e, n) => {
		let r = n + 1;
		/^\s*#/.test(e) && t.push({
			line: r,
			message: "# lines aren't allowed in an effect"
		}), /\breturn\b/.test(e) && t.push({
			line: r,
			message: "return would end the whole program; set c instead"
		}), /\bdiscard\b/.test(e) && t.push({
			line: r,
			message: "discard isn't allowed in an effect"
		});
	}), t;
}
function de(e) {
	return e.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (e) => e.replace(/[^\n]/g, " "));
}
var fe = "float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }\nvec3 srgbToLinear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }\nvec3 linearToSrgbU(vec3 c) { c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }\nvec3 linearToSrgb(vec3 c) { return clamp(linearToSrgbU(c), 0.0, 1.0); }";
function pe(e, t) {
	let n = [
		"#version 300 es",
		"precision highp float;",
		...e.uniforms.map((e) => `uniform ${e.glslType} ${e.key};`),
		fe,
		"out vec4 fx_frag;",
		"void main() {",
		"vec3 c = vec3(0.5);",
		"vec3 lin = c;"
	].join("\n"), r = t(`${n}\n${e.glsl}\nfx_frag = vec4(c + lin, 1.0);\n}\n`), i = {
		errors: [],
		warnings: []
	};
	if (!r) return i;
	let a = n.split("\n").length + 6, o = e.glsl.split("\n").length - 5 - 4;
	for (let e of r.matchAll(/^ERROR:\s*\d+:(\d+):\s*(.*)$/gm)) {
		let t = Number(e[1]) - a + 1, n = {
			line: t >= 1 && t <= o ? t : 0,
			message: e[2].trim()
		};
		(/undeclared identifier|no matching overloaded function/.test(n.message) ? i.warnings : i.errors).push(n);
	}
	return !i.errors.length && !i.warnings.length && i.errors.push({
		line: 0,
		message: r.trim()
	}), i;
}
function me() {
	if (typeof OffscreenCanvas > "u") return null;
	let e = new OffscreenCanvas(1, 1).getContext("webgl2");
	return e ? (t) => {
		let n = e.createShader(e.FRAGMENT_SHADER);
		if (!n) return null;
		try {
			return e.shaderSource(n, t), e.compileShader(n), e.getShaderParameter(n, e.COMPILE_STATUS) ? null : e.getShaderInfoLog(n) || "The shader didn't compile";
		} finally {
			e.deleteShader(n);
		}
	} : null;
}
//#endregion
//#region src/commands.ts
var he = 3e5;
function ge(e, t) {
	return t === "gmic" ? e.commands.has("gmic") : !M[t].unavailable;
}
function R(e) {
	throw Error(`Usage: ${e}`);
}
function z(e, t, n) {
	t || R(n);
	let r = c(t), i = e.effects().find((e) => e.slug === r);
	if (!i) throw Error(`No effect named "${t}". Type fx list to see them.`);
	return i;
}
function B(e, t, n) {
	t || R(n);
	let r = c(t), i = e.endpoints().find((e) => e.slug === r);
	if (!i) throw Error(`No endpoint named "${t}". Type api list to see them.`);
	return i;
}
function _e(e) {
	let t = e.targets();
	if (!t.length) throw Error("No photo to work on: select photos in the Library or open one in Develop.");
	return t;
}
function V(e) {
	let t = e.openPhoto();
	if (!t) throw Error("Open a photo in Develop first.");
	return t;
}
function ve(e, t) {
	if (t === "boolean") {
		if (e === "true" || e === "on") return !0;
		if (e === "false" || e === "off") return !1;
		throw Error(`Give true or false, not "${e}"`);
	}
	let n = Number(e);
	if (e.trim() === "" || !Number.isFinite(n)) throw Error(`Give a number, not "${e}"`);
	return n;
}
function ye(e) {
	if (e.aborted) throw new DOMException("Stopped", "AbortError");
}
function be(e) {
	return {
		photos: {
			summary: "the photos commands work on",
			usage: "photos",
			run(t) {
				let n = e.targets();
				if (!n.length) return t.info("None: select photos in the Library or open one in Develop.");
				for (let r of n) t.print(e.displayName(r));
			}
		},
		params: {
			summary: "the develop values get and set know",
			usage: "params [filter]\nWhere a panel shows a value in other units, the line gives both: (stored 10, the panel shows 9). get and set use the stored number.",
			run(t, n) {
				let r = (n[0] ?? "").toLowerCase(), i = e.develop.keys().filter((e) => !r || e.key.toLowerCase().includes(r) || e.label.toLowerCase().includes(r));
				if (!i.length) return t.info("No values match.");
				let a = Math.max(...i.map((e) => e.key.length));
				for (let n of i) {
					let r = e.develop.shown(n.key);
					t.print(`${n.key.padEnd(a)}  ${n.label}${r ? ` (stored ${r.stored}, the panel shows ${r.shown})` : ""}`);
				}
			}
		},
		get: {
			summary: "read a develop value of the open photo",
			usage: "get <key>\nPrints the stored number. Type params to see where a panel shows another.",
			run(t, n) {
				let [r] = n;
				if (r || R("get <key>"), V(e), !e.develop.keys().some((e) => e.key === r)) throw Error(`Unknown value "${r}". Type params to list them.`);
				t.print(String(e.develop.get(r)));
			}
		},
		set: {
			summary: "change a develop value of the open photo (one undo step)",
			usage: "set <key> <value> [<key> <value> …]\nGive the stored number. Type params to see where a panel shows another.",
			async run(t, n) {
				(n.length < 2 || n.length % 2) && R("set <key> <value> [<key> <value> …]"), V(e);
				let r = e.develop.keys(), i = [];
				for (let e = 0; e < n.length; e += 2) {
					let t = r.find((t) => t.key === n[e]);
					if (!t) throw Error(`Unknown value "${n[e]}". Type params to list them.`);
					i.push([t.key, ve(n[e + 1], t.kind)]);
				}
				for (let [t, n] of i) e.develop.set(t, n);
				await e.develop.commit("Terminal");
				for (let [n] of i) t.print(`${n} = ${String(e.develop.get(n))}`);
			}
		},
		fx: {
			summary: "scripted effects: list, new, edit, rm, apply, off",
			usage: "fx list\nfx new <name> [--glsl|--js|--gmic]\nfx edit <name>\nfx rm <name>\nfx apply <name> [amount]   (GLSL, on the open photo)\nfx off <name>",
			subcommands: [
				"list",
				"new",
				"edit",
				"rm",
				"apply",
				"off"
			],
			async run(t, n) {
				let [r, ...a] = n, { positional: o, flags: s } = i(a), l = o[0];
				switch (r) {
					case "list": return xe(t, e);
					case "new": {
						l || R("fx new <name> [--glsl|--js|--gmic]");
						let n = c(l);
						if (!n) throw Error("Give the effect a name with letters or digits, at most 40 characters.");
						if (e.effects().some((e) => e.slug === n)) throw Error(`There is already an effect named "${l}". Use fx edit.`);
						let r = [
							"js",
							"gmic",
							"glsl"
						].find((e) => s.includes(e)) ?? "glsl", i = M[r];
						if (!ge(e, r)) throw Error(i.unavailable ?? "");
						return e.edit({
							kind: "effect",
							isNew: !0,
							record: {
								name: l,
								slug: n,
								kind: r,
								source: i.template
							}
						}), t.info(`Editing ${l} (${i.label}). Save keeps it.`);
					}
					case "edit": {
						let n = z(e, l, "fx edit <name>");
						return e.edit({
							kind: "effect",
							isNew: !1,
							record: n
						}), t.info(`Editing ${n.name}.`);
					}
					case "rm": {
						let n = z(e, l, "fx rm <name>");
						return e.saveEffects(e.effects().filter((e) => e.slug !== n.slug)), t.print(`Removed ${n.name}.`);
					}
					case "apply":
					case "off": {
						let n = z(e, l, `fx ${r} <name>${r === "apply" ? " [amount]" : ""}`);
						if (n.kind !== "glsl") throw Error(`${n.name} isn't a live effect: run it with run ${n.slug}`);
						if (!e.isLive(n.slug)) throw Error(`${n.name} has errors and isn't running. Fix it with fx edit ${n.slug}.`);
						V(e);
						let i = 0;
						if (r === "apply") {
							if (i = o[1] === void 0 ? 1 : Number(o[1]), !Number.isFinite(i)) throw Error(`Give the amount as a number from 0 to 1, not "${o[1]}"`);
							i = Math.min(1, Math.max(0, i));
						}
						return e.develop.set(`${L(n.slug)}.${I}`, i), await e.develop.commit(`Terminal: ${n.name}`), r === "apply" && e.showEffectsPanel(), t.print(i > 0 ? `${n.name} at ${i}.` : `${n.name} off.`);
					}
					default: R("fx <list|new|edit|rm|apply|off> …");
				}
			}
		},
		run: {
			summary: "run a script effect on the photos, each into a new photo",
			usage: "run <name> [param=value …]",
			async run(t, n) {
				let { positional: r, named: a } = i(n), o = z(e, r[0], "run <name> [param=value …]"), s = M[o.kind];
				if (s.live) throw Error(`${o.name} is a live effect: use fx apply ${o.slug}`);
				if (!ge(e, o.kind)) throw Error(s.unavailable ?? "");
				if (o.kind === "gmic") {
					let n = Object.entries(a).map(([e, t]) => `${e}=${t}`);
					return e.commands.run("gmic", [
						"script",
						"--source",
						o.source,
						...n
					], t);
				}
				let c = l(o.source, o.kind);
				if (!c.ok) throw Error(`${o.name}: ${c.errors.map((e) => `line ${e.line}: ${e.message}`).join("; ")}`);
				let u = f(c.params, a);
				if (!u.ok) throw Error(u.errors.join("; "));
				await Se(t, e, o.slug, async (n, r) => {
					r.update(`${e.displayName(n)}: rendering…`);
					let i = await e.renderForScript(n, t.signal);
					r.update(`${e.displayName(n)}: running…`);
					let a = await e.runScript(o.source, {
						image: i,
						params: u.values,
						timeoutMs: e.timeLimitMs(),
						signal: t.signal,
						onProgress: (t) => r.update(`${e.displayName(n)}: ${Math.round(Math.min(1, Math.max(0, t)) * 100)}%`),
						onLog: (e) => t.print(e)
					});
					return {
						data: await e.encodePng(a),
						ext: "png"
					};
				});
			}
		},
		api: {
			summary: "imaging APIs: list, new, edit, rm, key, send",
			usage: "api list\napi new <name> [url]\napi edit <name>\napi rm <name>\napi key <name>\napi send <name> [placeholder=value …]",
			subcommands: [
				"list",
				"new",
				"edit",
				"rm",
				"key",
				"send"
			],
			async run(t, n) {
				let [r, ...a] = n, { positional: o, named: s } = i(a), l = o[0];
				switch (r) {
					case "list": {
						let n = e.endpoints();
						if (!n.length) return t.info("No endpoints yet. Add one with: api new <name> <url>");
						for (let e of n) t.print(`${e.slug}  ${e.method} ${e.url}`);
						return;
					}
					case "new": {
						l || R("api new <name> [url]");
						let n = c(l);
						if (!n) throw Error("Give the endpoint a name with letters or digits, at most 40 characters.");
						if (e.endpoints().some((e) => e.slug === n)) throw Error(`There is already an endpoint named "${l}". Use api edit.`);
						return e.edit({
							kind: "endpoint",
							isNew: !0,
							record: p(l, o[1] ?? "https://")
						}), t.info(`Setting up ${l}. Save keeps it.`);
					}
					case "edit": {
						let n = B(e, l, "api edit <name>");
						return e.edit({
							kind: "endpoint",
							isNew: !1,
							record: n
						}), t.info(`Editing ${n.name}.`);
					}
					case "rm": {
						let n = B(e, l, "api rm <name>");
						return e.saveEndpoints(e.endpoints().filter((e) => e.slug !== n.slug)), await e.keys.delete(n.slug), t.print(`Removed ${n.name} and its key.`);
					}
					case "key": {
						let n = B(e, l, "api key <name>"), r = await t.askSecret(`Key for ${n.name}:`);
						if (r === null || !r.trim()) return t.info("No key set.");
						let i = await e.keys.set(n.slug, r.trim());
						return t.print(i ? `Key kept for ${n.name}.` : `Key held for ${n.name} until Safelight closes: this computer has no keychain.`);
					}
					case "send": return Ce(t, e, B(e, l, "api send <name> [placeholder=value …]"), s);
					default: R("api <list|new|edit|rm|key|send> …");
				}
			}
		}
	};
}
function xe(e, t) {
	let n = t.effects();
	if (!n.length) return e.info("No effects yet. Make one with: fx new <name> [--glsl|--js|--gmic]");
	for (let r of n) {
		let n = l(r.source, r.kind), i = M[r.kind], a = i.live ? t.isLive(r.slug) ? "live" : "has errors" : "run", o = n.ok && n.params.length ? `  ${n.params.map((e) => e.key).join(", ")}` : "";
		e.print(`${r.slug}  ${i.label}  ${a}${o}`);
	}
}
async function Se(e, t, n, r) {
	let i = _e(t), a = 0;
	for (let o of i) {
		ye(e.signal);
		let i = t.displayName(o), s = e.progress(`${i}: starting…`);
		try {
			let { data: c, ext: l } = await r(o, s);
			ye(e.signal);
			let u = await t.importBeside(o, c, n, l);
			if (!u.ok) throw Error(u.error);
			a++, s.done(`${i} → ${u.name}`);
		} catch (t) {
			if (e.signal.aborted) throw s.done(`${i}: stopped`), t;
			s.done(`${i}: failed`), e.error(`${i}: ${t instanceof Error ? t.message : String(t)}`);
		}
	}
	i.length > 1 && e.info(`${a} of ${i.length} done.`);
}
async function H(e, t, n) {
	let r = new URL(t).origin, i = () => /* @__PURE__ */ Error(`Safelight isn't allowed to reach ${r}.`);
	if (n.has(r)) throw i();
	if (!await e.network.hasAccess(t) && !await e.network.requestAccess(t)) throw n.add(r), i();
}
async function Ce(e, t, n, r) {
	let i = n.auth ? await t.keys.get(n.slug) : null, a = x(n, {
		bytes: /* @__PURE__ */ new Uint8Array(),
		type: n.format
	}, {
		...r,
		filename: "photo"
	}, i);
	if (!a.ok) throw Error(a.error);
	_e(t);
	let o = /* @__PURE__ */ new Set();
	await H(t, a.url, o), await Se(e, t, n.slug, async (s, c) => {
		let l = t.displayName(s);
		c.update(`${l}: rendering…`);
		let u = x(n, await t.renderForSend(s, n, e.signal), {
			...r,
			filename: l
		}, i);
		if (!u.ok) throw Error(u.error);
		new URL(u.url).origin !== new URL(a.url).origin && await H(t, u.url, o), c.update(`${l}: sending…`);
		let d = await ae(n, await t.network.fetch(u.url, {
			...u.init,
			timeoutMs: he,
			signal: e.signal
		}));
		if (d.kind === "url") {
			await H(t, d.url, o), c.update(`${l}: downloading…`);
			let n = await t.network.fetch(d.url, {
				method: "GET",
				timeoutMs: he,
				signal: e.signal
			});
			d = n.ok ? j(new Uint8Array(await n.arrayBuffer()), "") : {
				kind: "error",
				error: `The image address answered ${n.status}`
			};
		}
		if (d.kind === "error") throw Error(d.error);
		if (d.kind !== "image") throw Error("The answer had no image");
		return {
			data: new Blob([d.bytes], { type: d.type }),
			ext: k(d.type)
		};
	});
}
//#endregion
//#region src/console/observable.ts
var U = class {
	value;
	listeners = /* @__PURE__ */ new Set();
	constructor(e) {
		this.value = e;
	}
	get = () => this.value;
	set(e) {
		this.value = e;
		for (let e of this.listeners) e();
	}
	subscribe = (e) => (this.listeners.add(e), () => this.listeners.delete(e));
};
//#endregion
//#region src/console/terminal.ts
function W(e) {
	return typeof e == "function" ? e() : e;
}
var we = class {
	commands;
	options;
	snapshot;
	listeners = /* @__PURE__ */ new Set();
	nextId = 1;
	job = null;
	secret = null;
	cursor;
	draft = "";
	constructor(e, t = {}) {
		this.commands = e, this.options = t;
		let n = (t.history ?? []).slice(-200);
		this.snapshot = {
			lines: [],
			history: n,
			busy: !1,
			prompt: null
		}, this.cursor = n.length;
	}
	subscribe = (e) => (this.listeners.add(e), () => this.listeners.delete(e));
	getSnapshot = () => this.snapshot;
	set(e) {
		this.snapshot = {
			...this.snapshot,
			...e
		};
		for (let e of this.listeners) e();
	}
	push(e, t) {
		let n = this.nextId++, r = this.options.maxLines ?? 2e3;
		return this.set({ lines: [...this.snapshot.lines, {
			id: n,
			kind: e,
			text: t
		}].slice(-r) }), n;
	}
	replace(e, t) {
		this.set({ lines: this.snapshot.lines.map((n) => n.id === e ? {
			...n,
			text: t
		} : n) });
	}
	write(e, t) {
		for (let n of t.split("\n")) this.push(e, n);
	}
	clear() {
		this.set({ lines: [] });
	}
	async submit(e) {
		await this.run(e);
	}
	async run(e) {
		let t = performance.now(), n = this.nextId, r = { json: null }, i = await this.execute(e, r), a = this.snapshot.lines.filter((e) => e.id >= n && e.kind !== "input"), o = (e) => a.filter((t) => e.includes(t.kind)).map((e) => e.text).join("\n");
		return {
			ok: i,
			text: o(["output", "info"]),
			json: r.json,
			error: o(["error"]) || null,
			ms: performance.now() - t
		};
	}
	async execute(e, n) {
		if (this.secret) {
			let t = this.secret;
			return this.secret = null, this.push("info", `${this.snapshot.prompt?.label ?? ""} ${"•".repeat(Math.min(6, e.length))}`), this.set({ prompt: null }), t(e), !0;
		}
		if (!e.trim()) return !0;
		if (this.push("input", e), this.remember(e), this.job) return this.push("error", "Wait for the running command, or press Ctrl+C to stop it."), !1;
		let r;
		try {
			r = t(e);
		} catch (e) {
			return this.push("error", e.message), !1;
		}
		let [i, ...a] = r;
		if (i === "help") return this.help(a[0]);
		if (i === "clear") return this.clear(), !0;
		let o = W(this.commands), s = Object.hasOwn(o, i) ? o[i] : void 0;
		if (!s) return this.push("error", `Unknown command "${i}". Type help for the list.`), !1;
		let c = new AbortController();
		this.job = c, this.set({ busy: !0 });
		try {
			return await s.run(this.context(c.signal, n), a), !0;
		} catch (e) {
			return c.signal.aborted ? this.push("info", "Stopped.") : this.write("error", e instanceof Error ? e.message : String(e)), !1;
		} finally {
			this.job = null, this.set({
				busy: !1,
				prompt: null
			}), this.secret = null;
		}
	}
	cancel() {
		if (this.secret) {
			let e = this.secret;
			this.secret = null, this.set({ prompt: null }), e(null);
		} else this.job?.abort();
	}
	context(e, t) {
		return {
			signal: e,
			result: (e) => {
				t.json = e;
			},
			print: (e) => this.write("output", e),
			error: (e) => this.write("error", e),
			info: (e) => this.write("info", e),
			progress: (e) => {
				let t = this.push("info", e);
				return {
					update: (e) => this.replace(t, e),
					done: (e) => {
						e !== void 0 && this.replace(t, e);
					}
				};
			},
			askSecret: (e) => new Promise((t) => {
				this.secret = t, this.set({ prompt: {
					label: e,
					secret: !0
				} });
			})
		};
	}
	help(e) {
		let t = W(this.commands);
		if (e) {
			let n = Object.hasOwn(t, e) ? t[e] : void 0;
			return n ? (this.push("output", n.usage), n.summary && this.push("output", n.summary), !0) : (this.push("error", `Unknown command "${e}".`), !1);
		}
		let n = [
			...Object.entries(t).map(([e, t]) => [e, t.summary]),
			["help", "list the commands, or help <command>"],
			["clear", "clear the console (Ctrl+L)"]
		], r = Math.max(...n.map(([e]) => e.length));
		for (let [e, t] of n) this.push("output", `  ${e.padEnd(r)}  ${t}`);
		return !0;
	}
	remember(e) {
		let t = this.snapshot.history, n = t[t.length - 1] === e ? t : [...t, e].slice(-200);
		this.cursor = n.length, this.draft = "", n !== t && (this.set({ history: n }), this.options.saveHistory?.(n));
	}
	historyStep(e, t) {
		let n = this.snapshot.history;
		return this.cursor === n.length && (this.draft = t), this.cursor = Math.max(0, Math.min(n.length, this.cursor + e)), this.cursor === n.length ? this.draft : n[this.cursor];
	}
}, Te = {
	fx: {
		list: "your effects",
		new: "write a new effect",
		edit: "change an effect",
		rm: "delete an effect",
		apply: "turn a GLSL effect on for the open photo",
		off: "turn a GLSL effect off for the open photo"
	},
	api: {
		list: "your endpoints",
		new: "set up an endpoint",
		edit: "change an endpoint",
		rm: "delete an endpoint and its key",
		key: "enter an endpoint's key",
		send: "send the photos"
	}
}, Ee = [{
	label: "help",
	insert: "help ",
	detail: "list the commands, or help <command>"
}, {
	label: "clear",
	insert: "clear ",
	detail: "clear the console (Ctrl+L)"
}], De = /\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g;
function Oe(e, t, n) {
	let r = t;
	for (; r > 0 && !/\s/.test(e[r - 1]);) r--;
	let i = t;
	for (; i < e.length && !/\s/.test(e[i]);) i++;
	let a = e.slice(r, t), o = e.slice(0, r).trim(), s = o ? o.split(/\s+/) : [], c = e.slice(i).trim(), l = Ae(a, je(s, [...s, ...c ? c.split(/\s+/) : []], a, n)), u = l.length === 1 && l[0].insert.trim() === a ? [] : l;
	return {
		from: r,
		to: i,
		items: u
	};
}
function ke(e, t, n) {
	let r = e.slice(t.to), i = /^\s/.test(r) ? n.insert.trimEnd() : n.insert, a = t.from + i.length + (/^\s/.test(r) && i !== n.insert ? 1 : 0);
	return {
		text: e.slice(0, t.from) + i + r,
		cursor: a
	};
}
function Ae(e, t) {
	let n = e.toLowerCase();
	if (!n) return t;
	let r = t.filter((e) => e.label.toLowerCase().startsWith(n)), i = t.filter((e) => !e.label.toLowerCase().startsWith(n) && e.label.toLowerCase().includes(n));
	return [...r, ...i];
}
function je(e, t, n, r) {
	let [i, a] = e, o = e.length;
	if (o === 0) return n ? [...Object.entries(W(r.commands)).map(([e, t]) => ({
		label: e,
		insert: `${e} `,
		detail: t.summary
	})), ...Ee] : [];
	if (i === "help") return o === 1 ? Object.entries(W(r.commands)).map(([e, t]) => ({
		label: e,
		insert: `${e} `,
		detail: t.summary
	})) : [];
	if (i === "fx") return Me(o, a, t, r);
	if (i === "run") {
		if (o === 1) return G(r.effects().filter((e) => !M[e.kind].live && Pe(e.kind, r)));
		let i = r.effects().find((t) => t.slug === e[1]), a = i && i.kind !== "gmic" ? l(i.source, i.kind) : null;
		return a?.ok ? ze(a.params, t, n) : [];
	}
	if (i === "api") return Ne(o, a, e, t, r);
	if (i === "get") return o === 1 ? Ie(r.developKeys()) : [];
	if (i === "set") return o % 2 == 1 ? Ie(r.developKeys()) : r.developKeys().find((t) => t.key === e[o - 1])?.kind === "boolean" ? [Le("true"), Le("false")] : [];
	let s = W(r.commands)[i];
	return o === 1 && s?.subcommands ? s.subcommands.map((e) => ({
		label: e,
		insert: `${e} `
	})) : [];
}
function Me(e, t, n, r) {
	if (e === 1) return Fe("fx", r);
	let i = r.effects();
	return e === 2 && (t === "edit" || t === "rm") ? G(i) : e === 2 && (t === "apply" || t === "off") ? G(i.filter((e) => e.kind === "glsl")) : e >= 3 && t === "new" ? [
		"glsl",
		"js",
		"gmic"
	].filter((e) => Pe(e, r) && !n.includes(`--${e}`)).map((e) => ({
		label: `--${e}`,
		insert: `--${e} `,
		detail: M[e].label
	})) : [];
}
function Ne(e, t, n, r, i) {
	if (e === 1) return Fe("api", i);
	let a = i.endpoints();
	if (e === 2 && t && [
		"edit",
		"rm",
		"key",
		"send"
	].includes(t)) return a.map((e) => ({
		label: e.slug,
		insert: `${e.slug} `,
		detail: e.url
	}));
	if (e >= 3 && t === "send") {
		let e = a.find((e) => e.slug === n[2]);
		if (!e) return [];
		let t = [];
		for (let n of [
			e.url,
			...Object.values(e.fields),
			...Object.values(e.headers)
		]) for (let e of n.matchAll(De)) e[1] !== "filename" && !t.includes(e[1]) && t.push(e[1]);
		return t.filter((e) => !Re(r, e)).map((e) => ({
			label: `${e}=`,
			insert: `${e}=`,
			detail: "placeholder"
		}));
	}
	return [];
}
function Pe(e, t) {
	return e === "gmic" ? Object.hasOwn(W(t.commands), "gmic") : !M[e].unavailable;
}
function Fe(e, t) {
	return (W(t.commands)[e]?.subcommands ?? []).map((t) => ({
		label: t,
		insert: `${t} `,
		detail: Te[e]?.[t]
	}));
}
function G(e) {
	return e.map((e) => ({
		label: e.slug,
		insert: `${e.slug} `,
		detail: M[e.kind].label
	}));
}
function Ie(e) {
	return e.map((e) => ({
		label: e.key,
		insert: `${e.key} `,
		detail: e.label === e.key ? void 0 : e.label
	}));
}
function Le(e) {
	return {
		label: e,
		insert: `${e} `
	};
}
function Re(e, t) {
	return e.some((e) => e.startsWith(`${t}=`));
}
function ze(e, t, n) {
	let r = n.indexOf("=");
	if (r > 0) {
		let t = e.find((e) => e.key === n.slice(0, r));
		return t?.type === "bool" ? ["true", "false"].map((e) => ({
			label: `${t.key}=${e}`,
			insert: `${t.key}=${e} `
		})) : [];
	}
	return e.filter((e) => !Re(t, e.key)).map((e) => ({
		label: `${e.key}=`,
		insert: `${e.key}=`,
		detail: Be(e)
	}));
}
function Be(e) {
	if (e.type === "bool") return `bool, default ${e.default}`;
	let t = e.min !== void 0 && e.max !== void 0 ? ` ${e.min} to ${e.max}` : "";
	return `${e.type}${t}, default ${e.default}`;
}
var Ve = class {
	host;
	registered = /* @__PURE__ */ new Map();
	constructor(e) {
		this.host = e;
	}
	sync(e) {
		let t = [], n = /* @__PURE__ */ new Map();
		for (let r of e) {
			if (r.kind !== "glsl") continue;
			if (n.size >= 24) {
				t.push(`${r.name}: only 24 GLSL effects run at once`);
				continue;
			}
			let e = l(r.source, "glsl"), i = e.ok ? ue(r.source) : e.errors;
			!e.ok || i.length ? t.push(`${r.name}: ${i.map((e) => `line ${e.line}: ${e.message}`).join("; ")}`) : n.set(r.slug, le(r, e));
		}
		for (let [e, t] of this.registered) n.has(e) ? t === He(n.get(e)) && n.delete(e) : (this.host.unregister(L(e)), this.registered.delete(e));
		for (let [e, t] of n) this.host.register(t), this.registered.set(e, He(t));
		return t;
	}
	has(e) {
		return this.registered.has(e);
	}
};
function He(e) {
	return JSON.stringify([
		e.name,
		e.phase,
		e.glsl,
		e.uniforms
	]);
}
//#endregion
//#region src/rt.ts
var K, q;
function Ue(e) {
	q = e, K = e.react;
}
//#endregion
//#region src/EffectsPanel.tsx
var J = "Script Effects", We = (e, t) => 10 ** Math.floor(Math.log10((t - e) / 100)), Ge = (e, t, n = 0) => Number((Math.round((e - n) / t) * t + n).toFixed(Math.min(100, Math.max(0, -Math.floor(Math.log10(t))))));
function Ke(e, t) {
	return function() {
		let n = K.useSyncExternalStore(e.subscribe, e.get), r = q.develop.useParamScope(), i = n.filter((e) => e.kind === "glsl" && t(e.slug)), { Panel: a } = q.components, { Stack: o, Text: s } = q.ui, c = q.i18n.useT();
		return /* @__PURE__ */ K.createElement(a, {
			id: J,
			title: c(J)
		}, i.length ? /* @__PURE__ */ K.createElement(o, { gap: 4 }, i.map((e) => /* @__PURE__ */ K.createElement(qe, {
			key: e.slug,
			effect: e,
			scope: r
		}))) : /* @__PURE__ */ K.createElement(s, {
			tone: "muted",
			title: c("Open the Terminal and type fx new <name>")
		}, c("No live effects")));
	};
}
function qe({ effect: e, scope: t }) {
	let { Slider: n } = q.components, { Section: r, NumberInput: i, Toggle: a, Row: o, Stack: s, Text: c } = q.ui, u = q.i18n.useT(), d = l(e.source, "glsl"), f = L(e.slug), p = (e) => `${f}.${e}`, m = () => t.commit(`Terminal: ${e.name}`), h = d.ok ? d.params : [];
	return /* @__PURE__ */ K.createElement(r, { title: e.name }, /* @__PURE__ */ K.createElement(s, { gap: 2 }, /* @__PURE__ */ K.createElement(n, {
		label: u("Amount"),
		value: Ge(Number(t.getParam(p("fx_amount")) ?? 0), .01),
		min: 0,
		max: 1,
		step: .01,
		defaultValue: 0,
		onChange: (e) => t.setParams({ [p(I)]: e }),
		onCommit: m
	}), h.map((e) => {
		let r = t.getParam(p(e.key)) ?? e.default;
		if (e.type === "bool") return /* @__PURE__ */ K.createElement(a, {
			key: e.key,
			label: e.label,
			checked: r === !0,
			onChange: (n) => {
				t.setParams({ [p(e.key)]: n }), m();
			}
		});
		if (e.min === void 0 || e.max === void 0) return /* @__PURE__ */ K.createElement(o, {
			key: e.key,
			gap: 6,
			justify: "space-between"
		}, /* @__PURE__ */ K.createElement(c, { tone: "secondary" }, e.label), /* @__PURE__ */ K.createElement(i, {
			"aria-label": e.label,
			step: e.type === "int" ? 1 : .01,
			value: Number(r),
			onChange: (n) => {
				t.setParams({ [p(e.key)]: e.type === "int" ? Math.round(n) : n }), m();
			}
		}));
		let s = e.type === "int" ? 1 : We(e.min, e.max);
		return /* @__PURE__ */ K.createElement(n, {
			key: e.key,
			label: e.label,
			value: Ge(Number(r), s, e.min),
			min: e.min,
			max: e.max,
			step: s,
			defaultValue: e.default,
			onChange: (n) => t.setParams({ [p(e.key)]: e.type === "int" ? Math.round(n) : n }),
			onCommit: m
		});
	})));
}
//#endregion
//#region src/extension-commands.ts
async function Je(e, t, n, r, i) {
	let { result: a } = await e.run(t, {
		words: n,
		photos: r,
		signal: i.signal,
		print: i.print,
		info: i.info,
		warn: i.error,
		progress: i.progress
	});
	a !== void 0 && i.result(a);
}
function Ye(e, t, n) {
	let r = {};
	for (let i of e.list()) n.includes(i.name) || Object.hasOwn(r, i.name) || (r[i.name] = {
		summary: i.summary,
		usage: i.usage.join("\n"),
		subcommands: i.subcommands.map((e) => e.name),
		run: (n, r) => Je(e, i.name, r, t(), n)
	});
	return r;
}
//#endregion
//#region src/library.ts
var Xe = "effects", Ze = "endpoints", Y = (e) => typeof e == "object" && !!e && !Array.isArray(e), X = (e) => typeof e == "string", Qe = (e) => Y(e) ? Object.fromEntries(Object.entries(e).filter((e) => X(e[1]))) : {};
function $e(e) {
	let t = e.get(Xe, []);
	if (!Array.isArray(t)) return [];
	let n = /* @__PURE__ */ new Set(), r = [];
	for (let e of t) {
		if (!Y(e) || !X(e.name) || !X(e.source) || !oe(e.kind)) continue;
		let t = c(e.name);
		t && !n.has(t) && (n.add(t), r.push({
			name: e.name,
			slug: t,
			kind: e.kind,
			source: e.source
		}));
	}
	return r;
}
function et(e, t) {
	e.set(Xe, t.map(({ name: e, kind: t, source: n }) => ({
		name: e,
		kind: t,
		source: n
	})));
}
var tt = [
	"multipart",
	"body",
	"json-base64",
	"json-data-url"
], nt = ["image", "json"], rt = ["image/jpeg", "image/png"];
function it(e) {
	if (!Y(e) || !X(e.name) || !X(e.url)) return null;
	let t = p(e.name, e.url);
	if (!t.slug) return null;
	let n = e.auth === null ? null : Y(e.auth) && X(e.auth.header) ? {
		header: e.auth.header,
		prefix: X(e.auth.prefix) ? e.auth.prefix : ""
	} : t.auth;
	return {
		...t,
		method: e.method === "PUT" ? "PUT" : "POST",
		send: tt.includes(e.send) ? e.send : t.send,
		field: X(e.field) ? e.field : t.field,
		format: rt.includes(e.format) ? e.format : t.format,
		longEdge: e.longEdge === null ? null : typeof e.longEdge == "number" && e.longEdge >= 16 ? Math.round(e.longEdge) : t.longEdge,
		quality: typeof e.quality == "number" ? Math.min(1, Math.max(.1, e.quality)) : t.quality,
		fields: Qe(e.fields),
		headers: Qe(e.headers),
		auth: n,
		reply: nt.includes(e.reply) ? e.reply : t.reply,
		path: X(e.path) ? e.path : ""
	};
}
function at(e) {
	let t = e.get(Ze, []);
	if (!Array.isArray(t)) return [];
	let n = /* @__PURE__ */ new Set();
	return t.map(it).filter((e) => !!e && !n.has(e.slug) && !!n.add(e.slug));
}
function ot(e, t) {
	e.set(Ze, t.map(({ slug: e, ...t }) => t));
}
//#endregion
//#region src/effects/js-runner.ts
var st = "\"use strict\";\n(() => {\n  const names = [\"fetch\", \"XMLHttpRequest\", \"WebSocket\", \"EventSource\", \"importScripts\", \"Worker\", \"SharedWorker\"];\n  for (const scope of [globalThis, self]) {\n    for (let o = scope; o; o = Object.getPrototypeOf(o)) {\n      for (const n of names) if (Object.prototype.hasOwnProperty.call(o, n)) try { delete o[n]; } catch {}\n    }\n    for (const n of names) try { Object.defineProperty(scope, n, { value: undefined, writable: false, configurable: false }); } catch {}\n  }\n})();\n(() => {\n  // Helpers are properties of the global object, not declarations, so the\n  // script may declare its own of the same name; one it declared as a\n  // function is in place before this runs, and is left alone.\n  const post = self.postMessage.bind(self);\n  const MAX_LOG = 500;\n  let logged = 0;\n  let lastProgress = -1;\n  let lastProgressAt = 0;\n  const helpers = {\n    clamp: (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x)),\n    lerp: (a, b, t) => a + (b - a) * t,\n    luma: (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b,\n    toLinear: (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)),\n    toSrgb: (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055),\n    createImage: (width, height) => {\n      const data = new Float32Array(width * height * 4);\n      for (let i = 3; i < data.length; i += 4) data[i] = 1;\n      return { width, height, data };\n    },\n    progress: (fraction) => {\n      const value = Number(fraction);\n      const now = Date.now();\n      if (value >= 1 || Math.abs(value - lastProgress) >= 0.01 || now - lastProgressAt >= 250) {\n        lastProgress = value;\n        lastProgressAt = now;\n        post({ type: \"progress\", value });\n      }\n    },\n    log: (...values) => {\n      if (++logged <= MAX_LOG) post({ type: \"log\", text: values.map((v) => (typeof v === \"string\" ? v : JSON.stringify(v))).join(\" \") });\n    },\n  };\n  for (const [name, fn] of Object.entries(helpers)) if (!(name in globalThis)) globalThis[name] = fn;\n  self.onmessage = async (event) => {\n    const fail = (e) => post({ type: \"error\", message: e && e.name ? e.name + \": \" + e.message : String(e), stack: e && e.stack ? String(e.stack) : \"\" });\n    let fn;\n    try { fn = effect; } catch { fn = undefined; }\n    if (typeof fn !== \"function\") return post({ type: \"error\", message: \"The script has no function effect(image, params)\", stack: \"\" });\n    let out;\n    try { out = await fn(event.data.image, event.data.params); } catch (e) { return fail(e); }\n    if (logged > MAX_LOG) post({ type: \"log\", text: \"… \" + (logged - MAX_LOG) + \" more log lines not shown\" });\n    if (!out || typeof out !== \"object\" || !Number.isInteger(out.width) || !Number.isInteger(out.height) || out.width < 1 || out.height < 1)\n      return post({ type: \"error\", message: \"effect() must return an image: { width, height, data }\", stack: \"\" });\n    if (!out.data || out.data.length !== out.width * out.height * 4)\n      return post({ type: \"error\", message: \"The image's data must hold width × height × 4 values\", stack: \"\" });\n    const data = out.data instanceof Float32Array ? out.data : Float32Array.from(out.data);\n    post({ type: \"done\", image: { width: out.width, height: out.height, data } }, [data.buffer]);\n  };\n})();\n", ct = st.split("\n").length - 1;
function lt(e) {
	return st + e;
}
function ut(e) {
	let t = URL.createObjectURL(new Blob([e], { type: "text/javascript" })), n = new Worker(t);
	return URL.revokeObjectURL(t), n;
}
function dt(e, t) {
	return new Promise((n, r) => {
		if (t.signal?.aborted) return r(ft());
		let i = (t.createWorker ?? ut)(lt(e)), a = (e) => {
			clearTimeout(s), t.signal?.removeEventListener("abort", o), i.onmessage = null, i.onerror = null, i.terminate(), e();
		}, o = () => a(() => r(ft())), s = setTimeout(() => a(() => r(/* @__PURE__ */ Error(`The script took longer than ${t.timeoutMs / 1e3} s`))), t.timeoutMs);
		t.signal?.addEventListener("abort", o), i.onerror = (e) => {
			e.preventDefault(), a(() => r(Error(mt(e.lineno, e.message))));
		}, i.onmessage = ({ data: e }) => {
			let i = e;
			i.type === "progress" ? t.onProgress?.(i.value) : i.type === "log" ? t.onLog?.(i.text) : i.type === "error" ? a(() => r(Error(mt(pt(i.stack), i.message)))) : i.type === "done" && a(() => n(i.image));
		};
		let { image: c } = t;
		i.postMessage({
			image: c,
			params: t.params
		}, [c.data.buffer]);
	});
}
function ft() {
	return new DOMException("The script was stopped", "AbortError");
}
function pt(e) {
	for (let t of e.matchAll(/blob:\S*?:(\d+):\d+/g)) {
		let e = Number(t[1]);
		if (e > ct) return e;
	}
	return 0;
}
function mt(e, t) {
	let n = e - ct;
	return n > 0 ? `line ${n}: ${t}` : t;
}
//#endregion
//#region src/pixels.ts
function ht(e, t, n) {
	let r = new Float32Array(e.length);
	for (let t = 0; t < e.length; t++) r[t] = e[t] / 255;
	return {
		width: t,
		height: n,
		data: r
	};
}
function gt(e) {
	let t = new Uint8ClampedArray(e.data.length);
	for (let n = 0; n < t.length; n++) {
		let r = e.data[n];
		t[n] = Number.isNaN(r) ? 0 : Math.round(r * 255);
	}
	return t;
}
async function _t(e) {
	let t = await createImageBitmap(e, {
		colorSpaceConversion: "none",
		premultiplyAlpha: "none"
	});
	try {
		let e = new OffscreenCanvas(t.width, t.height).getContext("2d", { colorSpace: "srgb" });
		if (!e) throw Error("No 2D canvas to read the image with");
		return e.drawImage(t, 0, 0), {
			width: t.width,
			height: t.height,
			data: e.getImageData(0, 0, t.width, t.height).data
		};
	} finally {
		t.close();
	}
}
async function vt(e) {
	let t = new OffscreenCanvas(e.width, e.height), n = t.getContext("2d", { colorSpace: "srgb" });
	if (!n) throw Error("No 2D canvas to write the image with");
	return n.putImageData(new ImageData(gt(e), e.width, e.height), 0, 0), t.convertToBlob({ type: "image/png" });
}
function yt(e, t, n, r) {
	return `${e.replace(/\.[^.]*$/, "") || e}-${t}${r > 1 ? `-${r}` : ""}.${n}`;
}
var bt = /already exists/i, xt = 99;
async function St(e, t, n, r, i, a) {
	for (let o = 1; o <= xt; o++) {
		let s = yt(n, i, a, o), [c] = await e([{
			name: s,
			data: r
		}], { folder: t.folder });
		if (!c) return {
			ok: !1,
			error: "Nothing was imported"
		};
		if ("id" in c) return {
			ok: !0,
			name: s,
			id: c.id
		};
		if (!bt.test(c.error)) return {
			ok: !1,
			error: c.error
		};
	}
	return {
		ok: !1,
		error: `Every name up to ${yt(n, i, a, xt)} is in use`
	};
}
//#endregion
//#region src/settings.ts
var Ct = "scriptSize", wt = "timeLimit", Tt = "history", Et = 4096, Dt = 16384;
function Ot(e) {
	let t = e.get(Ct, Et);
	return typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.min(Dt, Math.round(t)) : Et;
}
function kt(e) {
	let t = e.get(wt, 120);
	return typeof t == "number" && Number.isFinite(t) ? Math.min(3600, Math.max(10, t)) : 120;
}
var At = {
	title: "Terminal",
	keywords: [
		"console",
		"script",
		"shortcut"
	],
	fields: [{
		key: Ct,
		label: "Script render size",
		hint: "Long edge in pixels of the photo a JavaScript effect gets; 0 for the original size. A float image takes 16 bytes a pixel.",
		type: "number",
		default: Et,
		min: 0,
		max: Dt,
		step: 256
	}, {
		key: wt,
		label: "Script time limit",
		hint: "Seconds a JavaScript effect may take on one photo before it is stopped.",
		type: "number",
		default: 120,
		min: 10,
		max: 3600,
		step: 10
	}]
};
//#endregion
//#region src/services.ts
async function jt(e, t, n, r) {
	let [i] = await e.export.renderPhotos([t], {
		colorSpace: "srgb",
		includeMetadata: !1,
		sharpenAmount: 0,
		pngBitDepth: 8,
		...n
	}, void 0, {
		processors: !1,
		signal: r
	});
	if (r.aborted) throw new DOMException("Stopped", "AbortError");
	if (!i?.blob) throw Error("Safelight couldn't render the photo");
	return i.blob;
}
var Mt = ({ scale: e = 1, offset: t = 0, options: n }) => e !== 1 || t !== 0 || n !== void 0;
function Nt(e, t, n, r) {
	let i = /* @__PURE__ */ new Map(), a = (e) => `key.${e}`, o = () => e.stores.useCatalogStore.getState(), s = () => e.stores.useDevelopStore.getState(), c = () => {
		let e = s().photoId;
		return e && o().photos.find((t) => t.id === e) || null;
	}, l = () => {
		let t = c();
		if (e.stores.useUIStore.getState().activeModule === "develop") return t ? [t] : [];
		let { photos: n, selectedIds: r, activePhotoId: i } = o(), a = n.filter((e) => r.has(e.id));
		if (a.length) return a;
		let s = n.find((e) => e.id === i);
		return s ? [s] : [];
	}, u = () => Object.entries(s().params).filter(([, e]) => typeof e == "number" || typeof e == "boolean"), d = (e) => Object.entries(s().params).find(([t]) => t === e);
	return {
		effects: () => $e(e.settings),
		saveEffects: (t) => {
			et(e.settings, t), r();
		},
		endpoints: () => at(e.settings),
		saveEndpoints: (t) => ot(e.settings, t),
		isLive: (e) => t.has(e),
		edit: n,
		commands: {
			has: (t) => e.commands.list().some((e) => e.name === t),
			run: (t, n, r) => Je(e.commands, t, n, l(), r)
		},
		targets: l,
		openPhoto: c,
		displayName: (t) => e.catalog.photoDisplayName(t),
		develop: {
			keys: () => [
				...u().map(([e, t]) => ({
					key: e,
					label: e,
					kind: typeof t == "boolean" ? "boolean" : "number"
				})),
				...e.develop.adjustments.list().map((e) => ({
					key: e.key,
					label: `${e.group}: ${e.label}`,
					kind: "number"
				})),
				...e.params.list().filter((e) => e.glslType === "float" || e.glslType === "int" || e.glslType === "bool").map((e) => ({
					key: e.qualifiedKey,
					label: `${e.stageName}: ${e.label ?? e.localKey}`,
					kind: e.glslType === "bool" ? "boolean" : "number"
				}))
			],
			get: (t) => {
				let n = s(), r = d(t);
				return r ? r[1] : e.develop.adjustments.list().some((e) => e.key === t) ? e.develop.adjustments.get(t) : n.paramBag[t] ?? e.params.get(t)?.default;
			},
			shown: (t) => {
				let n = e.params.get(t);
				if (!n?.display || !Mt(n.display)) return null;
				let r = (c() ? s().paramBag[t] : void 0) ?? n.default;
				return typeof r == "number" ? {
					stored: r,
					shown: e.params.format(t, r)
				} : null;
			},
			set: (t, n) => {
				let r = s(), i = d(t);
				return i ? typeof i[1] == typeof n && (r.setParam(t, n), !0) : typeof n == "number" && e.develop.adjustments.list().some((e) => e.key === t) ? (e.develop.adjustments.set(t, n), !0) : (r.setDynParam(t, n), !0);
			},
			commit: (e) => s().commitEdit(e)
		},
		showEffectsPanel: () => {
			e.dock.isPanelOpen("terminal.effects") || e.dock.togglePanel(F, {
				direction: "right",
				width: 280
			});
		},
		renderForScript: async (t, n) => {
			let r = await _t(await jt(e, t, {
				format: "image/png",
				longEdge: Ot(e.settings) || null
			}, n));
			return ht(r.data, r.width, r.height);
		},
		runScript: (e, t) => dt(e, t),
		timeLimitMs: () => kt(e.settings) * 1e3,
		encodePng: vt,
		renderForSend: async (t, n, r) => {
			let i = await jt(e, t, {
				format: n.format,
				longEdge: n.longEdge,
				quality: n.quality
			}, r);
			return {
				bytes: new Uint8Array(await i.arrayBuffer()),
				type: n.format
			};
		},
		importBeside: (t, n, r, i) => St(e.library.importFiles, t, e.catalog.photoDisplayName(t), n, r, i),
		network: {
			hasAccess: (t) => e.network.hasAccess(t),
			requestAccess: (t) => e.network.requestAccess(t),
			fetch: (t, n) => e.network.fetch(t, n)
		},
		keys: {
			get: async (t) => {
				let n = i.get(t);
				if (n) return n;
				try {
					return await e.secrets.get(a(t));
				} catch (e) {
					throw Error(`Couldn't read the key from the keychain: ${e instanceof Error ? e.message : String(e)}`);
				}
			},
			set: async (t, n) => await e.secrets.available().catch(() => !1) ? (await e.secrets.set(a(t), n), i.delete(t), !0) : (i.set(t, n), !1),
			delete: async (t) => {
				i.delete(t), await e.secrets.delete(a(t)).catch(() => void 0);
			}
		}
	};
}
//#endregion
//#region src/console/SuggestionList.tsx
var Pt = 20;
function Ft(e) {
	let t = q.ui.tokens, n = q.i18n.useT(), r = K.useRef(null);
	K.useEffect(() => {
		r.current?.querySelector(`[data-index="${e.selected}"]`)?.scrollIntoView?.({ block: "nearest" });
	}, [e.selected]);
	let i = e.items[e.selected]?.detail, a = e.side === "above" ? { bottom: "100%" } : e.side === "below" ? { top: "100%" } : {
		...e.side,
		maxHeight: Math.min(164, e.side.maxHeight)
	};
	return /* @__PURE__ */ K.createElement("div", {
		ref: r,
		id: e.id,
		role: "listbox",
		"aria-label": n("Suggestions"),
		onMouseDown: (e) => e.preventDefault(),
		className: "rounded-md border border-border bg-surface-2",
		style: {
			position: "absolute",
			left: 8,
			zIndex: 10,
			minWidth: 220,
			maxWidth: "calc(100% - 16px)",
			maxHeight: 164,
			...a,
			overflowY: "auto",
			boxShadow: t.shadowMenu,
			fontFamily: t.fontCode,
			fontSize: t.textSm,
			padding: 2
		}
	}, e.items.map((n, r) => /* @__PURE__ */ K.createElement("div", {
		key: `${n.label}-${r}`,
		id: `${e.id}-${r}`,
		"data-index": r,
		role: "option",
		"aria-selected": r === e.selected,
		onClick: () => e.onPick(r),
		style: {
			display: "flex",
			gap: 12,
			alignItems: "baseline",
			height: Pt,
			lineHeight: `${Pt}px`,
			padding: "0 6px",
			borderRadius: 3,
			cursor: "pointer",
			whiteSpace: "nowrap",
			background: r === e.selected ? t.surface4 : "transparent",
			color: t.textPrimary
		}
	}, /* @__PURE__ */ K.createElement("span", null, n.label))), i && /* @__PURE__ */ K.createElement("div", { style: {
		borderTop: `1px solid ${t.borderSubtle}`,
		marginTop: 2,
		padding: "3px 6px",
		color: t.textMuted,
		whiteSpace: "normal"
	} }, i));
}
//#endregion
//#region src/console/place-list.ts
function It(e, t, n) {
	let r = Math.min(t, Math.max(0, e.top)), i = Math.min(t, Math.max(0, e.bottom)), a = t - i, o = r;
	return a >= n || o < n && a >= o ? {
		top: i,
		maxHeight: a
	} : {
		bottom: t - r,
		maxHeight: o
	};
}
var Lt = [
	"box-sizing",
	"font-family",
	"font-size",
	"font-weight",
	"font-style",
	"font-variant-ligatures",
	"letter-spacing",
	"word-spacing",
	"line-height",
	"tab-size",
	"text-indent",
	"text-transform",
	"padding-top",
	"padding-right",
	"padding-bottom",
	"padding-left",
	"border-top-width",
	"border-right-width",
	"border-bottom-width",
	"border-left-width",
	"border-style"
];
function Rt(e, t) {
	let n = getComputedStyle(e), r = (e) => parseFloat(e) || 0, i = document.createElement("div");
	for (let e of Lt) i.style.setProperty(e, n.getPropertyValue(e));
	i.style.position = "absolute", i.style.visibility = "hidden", i.style.top = "0", i.style.left = "-9999px", i.style.whiteSpace = "pre-wrap", i.style.overflowWrap = "break-word", i.style.boxSizing = "border-box", i.style.width = `${e.clientWidth + r(n.borderLeftWidth) + r(n.borderRightWidth)}px`, i.textContent = e.value.slice(0, t);
	let a = document.createElement("span");
	a.textContent = "​", i.append(a), document.body.append(i);
	let o = r(n.lineHeight) || a.offsetHeight || r(n.fontSize) * 1.4 || 16, s = e.offsetTop + r(n.borderTopWidth) + a.offsetTop - e.scrollTop;
	return i.remove(), {
		top: s,
		bottom: s + o
	};
}
//#endregion
//#region src/effects/code-suggest.ts
var Z = (e) => (t) => ({
	label: t,
	insert: t,
	detail: e
}), zt = [
	{
		label: "luma",
		insert: "luma",
		detail: "float luma(vec3 c) · Safelight"
	},
	{
		label: "srgbToLinear",
		insert: "srgbToLinear",
		detail: "vec3 srgbToLinear(vec3 c) · Safelight"
	},
	{
		label: "linearToSrgb",
		insert: "linearToSrgb",
		detail: "vec3 linearToSrgb(vec3 c), clips to 0–1 · Safelight"
	},
	{
		label: "linearToSrgbU",
		insert: "linearToSrgbU",
		detail: "vec3 linearToSrgbU(vec3 c), keeps values past 1 · Safelight"
	}
], Bt = "abs acos asin atan ceil clamp cos cross degrees distance dot exp exp2 floor fract inversesqrt length log log2 max min mix mod normalize pow radians reflect round sign sin smoothstep sqrt step tan".split(" ").map(Z("GLSL")), Vt = "bool break const continue else false float for if int ivec2 ivec3 mat2 mat3 mat4 true vec2 vec3 vec4 while".split(" ").map(Z("GLSL")), Ht = [
	{
		label: "effect",
		insert: "effect",
		detail: "function effect(image, params): the image to import"
	},
	{
		label: "image",
		insert: "image",
		detail: "{ width, height, data }: RGBA floats, 0 to 1"
	},
	{
		label: "params",
		insert: "params",
		detail: "the @param values"
	},
	{
		label: "clamp",
		insert: "clamp",
		detail: "clamp(x, lo = 0, hi = 1)"
	},
	{
		label: "lerp",
		insert: "lerp",
		detail: "lerp(a, b, t)"
	},
	{
		label: "luma",
		insert: "luma",
		detail: "luma(r, g, b)"
	},
	{
		label: "toLinear",
		insert: "toLinear",
		detail: "toLinear(v): sRGB-encoded to linear"
	},
	{
		label: "toSrgb",
		insert: "toSrgb",
		detail: "toSrgb(v): linear to sRGB-encoded"
	},
	{
		label: "createImage",
		insert: "createImage",
		detail: "createImage(width, height): opaque black"
	},
	{
		label: "progress",
		insert: "progress",
		detail: "progress(fraction): shown in the Terminal"
	},
	{
		label: "log",
		insert: "log",
		detail: "log(...values): printed in the Terminal"
	}
], Ut = "async await break const continue else false Float32Array for function if let Math new return true while".split(" ").map(Z("JavaScript")), Wt = "abs atan2 cbrt ceil cos exp floor hypot log log2 max min PI pow random round sign sin sqrt tan trunc".split(" ").map(Z("Math")), Gt = [
	{
		label: "width",
		insert: "width",
		detail: "pixels"
	},
	{
		label: "height",
		insert: "height",
		detail: "pixels"
	},
	{
		label: "data",
		insert: "data",
		detail: "Float32Array, RGBA, rows from the top"
	}
], Kt = {
	glsl: [{
		label: "@param",
		insert: "@param ",
		detail: "@param <name> <float|int|bool> [min max] <default> [label]"
	}, {
		label: "@phase",
		insert: "@phase ",
		detail: "@phase scene|display"
	}],
	js: [{
		label: "@param",
		insert: "@param ",
		detail: "@param <name> <float|int|bool> [min max] <default> [label]"
	}]
}, qt = [
	"float",
	"int",
	"bool"
].map((e) => ({
	label: e,
	insert: `${e} `
})), Jt = [{
	label: "scene",
	insert: "scene",
	detail: "linear light, before the display transform"
}, {
	label: "display",
	insert: "display",
	detail: "display-encoded (the default)"
}], Yt = /[A-Za-z0-9_$]/;
function Xt(e, t, n) {
	let r = e.lastIndexOf("\n", t - 1) + 1, i = e.slice(r, t), a = t;
	for (; a > r && (Yt.test(e[a - 1]) || e[a - 1] === "@");) a--;
	let o = t;
	for (; o < e.length && Yt.test(e[o]);) o++;
	let s = e.slice(a, t), c = (e) => {
		let t = s.toLowerCase(), n = e.filter((e) => e.label.toLowerCase().startsWith(t) && e.label !== s);
		return {
			from: a,
			to: o,
			items: n
		};
	};
	if (/^\s*\/\//.test(i)) return /^\s*\/\/\s*@\w*$/.test(i) ? c(Kt[n]) : n === "glsl" && /^\s*\/\/\s*@phase\s+\w*$/.test(i) ? c(Jt) : /^\s*\/\/\s*@param\s+\w+\s+\w*$/.test(i) ? c(qt) : c([]);
	if (/^[0-9]/.test(s)) return c([]);
	let u = l(e, n), d = u.ok ? u.params : [];
	if (e[a - 1] === ".") {
		if (n !== "js") return c([]);
		let t = /([A-Za-z_$][\w$]*)\.$/.exec(e.slice(r, a))?.[1];
		return c(t === "params" ? d.map(Qt) : t === "image" ? Gt : t === "Math" ? Wt : []);
	}
	if (!s) return c([]);
	let f = n === "glsl" ? /\b(?:float|int|bool|vec[234]|ivec[234]|mat[234])\s+([A-Za-z_]\w*)/g : /\b(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/g, p = [...new Set([...e.matchAll(f)].map((e) => e[1]))].map(Z("declared here")), m = [...d.map(Qt), ...p], h = n === "glsl" ? [
		{
			label: "c",
			insert: "c",
			detail: "vec3, the colour"
		},
		...zt,
		...Bt,
		...Vt
	] : [...Ht, ...Ut], g = /* @__PURE__ */ new Set();
	return c([...m, ...h].filter((e) => !g.has(e.label) && !!g.add(e.label)));
}
function Zt(e, t, n) {
	return {
		text: e.slice(0, t.from) + n.insert + e.slice(t.to),
		cursor: t.from + n.insert.length
	};
}
function Qt(e) {
	let t = e.type !== "bool" && e.min !== void 0 && e.max !== void 0 ? `, ${e.min} to ${e.max}` : "";
	return {
		label: e.key,
		insert: e.key,
		detail: `${e.type} param${t}`
	};
}
//#endregion
//#region src/EffectEditor.tsx
function $t(e, t) {
	let n = l(e.source, e.kind);
	if (!n.ok) return {
		errors: n.errors,
		warnings: []
	};
	if (e.kind !== "glsl") return {
		errors: [],
		warnings: []
	};
	let r = ue(e.source);
	return r.length ? {
		errors: r,
		warnings: []
	} : t ? pe(le(e, n), t) : {
		errors: [],
		warnings: [{
			line: 0,
			message: q.i18n.t("Not compiled ahead: no WebGL2 here. Develop reports any error.")
		}]
	};
}
var en = (e) => e.line ? `line ${e.line}: ${e.message}` : e.message;
function tn(e) {
	let { Button: t, TextArea: n, Row: r, Text: i } = q.ui, a = q.i18n.useT(), [o, s] = K.useState(e.record.source), [c, l] = K.useState(null), [u, d] = K.useState(0), [f, p] = K.useState(!1), [m, h] = K.useState(0), [g, _] = K.useState({
		top: 0,
		maxHeight: 164
	}), [v, y] = K.useState(0), b = K.useRef(null), x = K.useRef(null), S = K.useRef(null), C = M[e.record.kind], w = e.record.kind === "gmic" ? null : e.record.kind, T = K.useMemo(() => f && w ? Xt(o, u, w) : null, [
		f,
		w,
		o,
		u
	]), E = T?.items ?? [], D = E.length > 0;
	K.useLayoutEffect(() => {
		let e = b.current, t = x.current;
		if (!D || !e || !t) return;
		let n = t.querySelector("[role=\"listbox\"]"), r = Math.min(164, n?.scrollHeight ?? 164) + 2;
		_(It(Rt(e, u), t.clientHeight, r));
	}, [
		D,
		u,
		o,
		E,
		m,
		v
	]), K.useLayoutEffect(() => {
		S.current !== null && b.current && (b.current.setSelectionRange(S.current, S.current), S.current = null);
	});
	let O = (e) => {
		if (!T || !E[e]) return;
		let t = Zt(o, T, E[e]);
		S.current = t.cursor, s(t.text), d(t.cursor), h(0), p(t.text.slice(0, t.cursor).endsWith(" ") && /@\w+ $/.test(t.text.slice(0, t.cursor)));
	}, k = (e) => {
		b.current = e.currentTarget;
		let t = e.ctrlKey || e.metaKey;
		if (t && e.key.toLowerCase() === "s") e.preventDefault(), A();
		else if (t && e.key === " ") e.preventDefault(), d(e.currentTarget.selectionStart), h(0), p(!0);
		else if (D && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
			e.preventDefault();
			let t = e.key === "ArrowDown" ? 1 : -1;
			h((e) => (e + t + E.length) % E.length);
		} else D && e.key === "Tab" && !e.shiftKey ? (e.preventDefault(), O(m)) : D && e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), p(!1)) : (e.key === "Enter" || e.key === "ArrowLeft" || e.key === "ArrowRight") && p(!1);
	}, A = () => {
		let t = {
			...e.record,
			source: o
		}, n = $t(t, e.compile);
		l(n), n.errors.length || e.onSave(t);
	};
	return /* @__PURE__ */ K.createElement("div", { style: {
		display: "flex",
		flexDirection: "column",
		height: "100%",
		gap: 6,
		padding: 6,
		boxSizing: "border-box"
	} }, /* @__PURE__ */ K.createElement(r, { gap: 6 }, /* @__PURE__ */ K.createElement("div", { style: {
		flex: 1,
		minWidth: 0
	} }, /* @__PURE__ */ K.createElement(i, null, e.record.name, " ", /* @__PURE__ */ K.createElement(i, { tone: "muted" }, "· ", a(C.live ? "{engine} · live" : "{engine} · run", { engine: C.label })))), /* @__PURE__ */ K.createElement(t, {
		size: "sm",
		variant: "primary",
		onClick: A
	}, a("Save")), /* @__PURE__ */ K.createElement(t, {
		size: "sm",
		variant: "ghost",
		onClick: e.onClose
	}, e.isNew ? a("Discard") : a("Close"))), /* @__PURE__ */ K.createElement("div", {
		ref: x,
		style: {
			position: "relative",
			flex: 1,
			minHeight: 80,
			display: "flex"
		}
	}, /* @__PURE__ */ K.createElement(n, {
		mono: !0,
		"aria-label": a("{name} source", { name: e.record.name }),
		role: "combobox",
		"aria-expanded": D,
		"aria-controls": D ? "terminal-code-suggestions" : void 0,
		"aria-activedescendant": D ? `terminal-code-suggestions-${m}` : void 0,
		"aria-autocomplete": "list",
		spellCheck: !1,
		value: o,
		onChange: (e) => {
			s(e), h(0), p(!0);
		},
		onInput: (e) => {
			b.current = e.currentTarget, d(e.currentTarget.selectionStart);
		},
		onSelect: (e) => {
			b.current = e.currentTarget, d(e.currentTarget.selectionStart);
		},
		onScroll: () => y((e) => e + 1),
		onMouseDown: () => p(!1),
		onBlur: () => p(!1),
		onKeyDown: k,
		style: {
			flex: 1,
			resize: "none"
		}
	}), D && /* @__PURE__ */ K.createElement(Ft, {
		id: "terminal-code-suggestions",
		items: E,
		selected: m,
		side: g,
		onPick: O
	})), c && (c.errors.length > 0 || c.warnings.length > 0) && /* @__PURE__ */ K.createElement("div", {
		role: "status",
		style: {
			maxHeight: 80,
			overflow: "auto"
		}
	}, c.errors.map((e, t) => /* @__PURE__ */ K.createElement("div", { key: `e${t}` }, /* @__PURE__ */ K.createElement(i, {
		mono: !0,
		selectable: !0,
		tone: "danger"
	}, en(e)))), c.warnings.map((e, t) => /* @__PURE__ */ K.createElement("div", { key: `w${t}` }, /* @__PURE__ */ K.createElement(i, {
		mono: !0,
		selectable: !0,
		tone: "muted"
	}, en(e))))));
}
//#endregion
//#region src/EndpointEditor.tsx
function nn(e, t = h) {
	let n = {}, r = e.split(/\r?\n/);
	for (let e = 0; e < r.length; e++) {
		let i = r[e];
		if (!i.trim()) continue;
		let a = i.indexOf(":"), o = a > 0 ? i.slice(0, a).trim() : "";
		if (!o) return {
			ok: !1,
			error: t("Line {line}: write name: value", { line: e + 1 })
		};
		n[o] = i.slice(a + 1).trim();
	}
	return {
		ok: !0,
		pairs: n
	};
}
function rn(e) {
	return Object.entries(e).map(([e, t]) => `${e}: ${t}`).join("\n");
}
var an = [
	{
		value: "multipart",
		label: "Form upload (multipart)"
	},
	{
		value: "body",
		label: "Image as the whole body"
	},
	{
		value: "json-base64",
		label: "JSON, image as base64"
	},
	{
		value: "json-data-url",
		label: "JSON, image as a data URL"
	}
], on = [{
	value: "image",
	label: "An image"
}, {
	value: "json",
	label: "JSON with the image in it"
}], sn = [{
	value: "image/jpeg",
	label: "JPEG"
}, {
	value: "image/png",
	label: "PNG"
}];
function cn(e) {
	let { Button: t, TextInput: n, NumberInput: r, TextArea: i, Select: a, Field: o, Toggle: s, Row: c, Stack: l, Text: u } = q.ui, d = q.i18n.useT(), f = (e) => e.map((e) => ({
		value: e.value,
		label: d(e.label)
	})), [p, m] = K.useState(e.record), [h, _] = K.useState(rn(e.record.fields)), [v, y] = K.useState(rn(e.record.headers)), [b, x] = K.useState([]), [S, C] = K.useState(!1), w = (e) => m((t) => ({
		...t,
		...e
	})), T = async () => {
		let t = nn(h, d), n = nn(v, d), r = {
			...p,
			url: p.url.trim(),
			fields: t.ok ? t.pairs : {},
			headers: n.ok ? n.pairs : {}
		}, i = [
			...t.ok ? [] : [d("Fields: {error}", { error: t.error })],
			...n.ok ? [] : [d("Headers: {error}", { error: n.error })],
			...g(r, d)
		];
		if (x(i), !i.length) {
			C(!0);
			try {
				await e.onSave(r);
			} catch (e) {
				x([e instanceof Error ? e.message : String(e)]);
			} finally {
				C(!1);
			}
		}
	};
	return /* @__PURE__ */ K.createElement("div", { style: {
		height: "100%",
		overflow: "auto",
		padding: 8,
		boxSizing: "border-box"
	} }, /* @__PURE__ */ K.createElement(l, { gap: 8 }, /* @__PURE__ */ K.createElement(c, { gap: 6 }, /* @__PURE__ */ K.createElement("div", { style: {
		flex: 1,
		minWidth: 0
	} }, /* @__PURE__ */ K.createElement(u, null, p.name)), /* @__PURE__ */ K.createElement(t, {
		size: "sm",
		variant: "primary",
		disabled: S,
		onClick: () => void T()
	}, d("Save")), /* @__PURE__ */ K.createElement(t, {
		size: "sm",
		variant: "ghost",
		onClick: e.onClose
	}, e.isNew ? d("Discard") : d("Close"))), /* @__PURE__ */ K.createElement(o, { label: d("Address") }, /* @__PURE__ */ K.createElement(c, { gap: 6 }, /* @__PURE__ */ K.createElement("div", { style: { width: 90 } }, /* @__PURE__ */ K.createElement(a, {
		ariaLabel: d("Method"),
		value: p.method,
		onChange: (e) => w({ method: e === "PUT" ? "PUT" : "POST" }),
		options: [{
			value: "POST",
			label: "POST"
		}, {
			value: "PUT",
			label: "PUT"
		}]
	})), /* @__PURE__ */ K.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ K.createElement(n, {
		"aria-label": d("Address"),
		title: d("{name} is filled from name=value when you send; {filename} is the photo's name.", {
			name: "{{name}}",
			filename: "{{filename}}"
		}),
		spellCheck: !1,
		className: "font-code",
		value: p.url,
		onChange: (e) => w({ url: e })
	})))), /* @__PURE__ */ K.createElement(o, { label: d("Send the photo as") }, /* @__PURE__ */ K.createElement(a, {
		ariaLabel: d("Send the photo as"),
		value: p.send,
		onChange: (e) => w({ send: e }),
		options: f(an)
	})), p.send !== "body" && /* @__PURE__ */ K.createElement(o, { label: p.send === "multipart" ? d("Image field") : d("Image key") }, /* @__PURE__ */ K.createElement(n, {
		"aria-label": d("Image field"),
		title: p.send === "multipart" ? void 0 : d("Dots nest: input.image"),
		spellCheck: !1,
		className: "font-code",
		value: p.field,
		onChange: (e) => w({ field: e })
	})), /* @__PURE__ */ K.createElement(c, { gap: 8 }, /* @__PURE__ */ K.createElement(o, { label: d("Format") }, /* @__PURE__ */ K.createElement(a, {
		ariaLabel: d("Format"),
		value: p.format,
		onChange: (e) => w({ format: e }),
		options: sn
	})), /* @__PURE__ */ K.createElement(o, { label: d("Long edge (px)") }, /* @__PURE__ */ K.createElement(r, {
		"aria-label": d("Long edge"),
		title: d("0 for the original size"),
		min: 0,
		max: 16384,
		step: 256,
		value: p.longEdge ?? 0,
		onChange: (e) => w({ longEdge: e > 0 ? e : null })
	})), p.format === "image/jpeg" && /* @__PURE__ */ K.createElement(o, { label: d("Quality") }, /* @__PURE__ */ K.createElement(r, {
		"aria-label": d("Quality"),
		min: .1,
		max: 1,
		step: .01,
		value: p.quality,
		onChange: (e) => w({ quality: e })
	}))), /* @__PURE__ */ K.createElement(o, { label: p.send === "multipart" ? d("Other form fields") : p.send === "body" ? d("Other fields (unused)") : d("Other JSON keys") }, /* @__PURE__ */ K.createElement(i, {
		mono: !0,
		"aria-label": d("Other fields"),
		title: d("One name: value a line."),
		rows: 3,
		value: h,
		onChange: _
	})), /* @__PURE__ */ K.createElement(o, { label: d("Key") }, /* @__PURE__ */ K.createElement(l, { gap: 6 }, /* @__PURE__ */ K.createElement(s, {
		label: d("Send a key"),
		checked: p.auth !== null,
		onChange: (e) => w({ auth: e ? {
			header: "Authorization",
			prefix: "Bearer "
		} : null })
	}), p.auth && /* @__PURE__ */ K.createElement(c, { gap: 6 }, /* @__PURE__ */ K.createElement(n, {
		"aria-label": d("Key header"),
		title: d("Set the key itself with: api key {slug}", { slug: p.slug }),
		spellCheck: !1,
		className: "font-code",
		value: p.auth.header,
		onChange: (e) => w({ auth: {
			...p.auth,
			header: e
		} })
	}), /* @__PURE__ */ K.createElement(n, {
		"aria-label": d("Key prefix"),
		title: d("Set the key itself with: api key {slug}", { slug: p.slug }),
		spellCheck: !1,
		className: "font-code",
		value: p.auth.prefix,
		onChange: (e) => w({ auth: {
			...p.auth,
			prefix: e
		} })
	})))), /* @__PURE__ */ K.createElement(o, { label: d("Other headers") }, /* @__PURE__ */ K.createElement(i, {
		mono: !0,
		"aria-label": d("Other headers"),
		title: d("One name: value a line."),
		rows: 2,
		value: v,
		onChange: y
	})), /* @__PURE__ */ K.createElement(o, { label: d("The answer is") }, /* @__PURE__ */ K.createElement(a, {
		ariaLabel: d("The answer is"),
		value: p.reply,
		onChange: (e) => w({ reply: e }),
		options: f(on)
	})), p.reply === "json" && /* @__PURE__ */ K.createElement(o, { label: d("Image in the JSON") }, /* @__PURE__ */ K.createElement(n, {
		"aria-label": d("Image path"),
		title: d("Dot path to base64, a data URL or an image address: output.0.url"),
		spellCheck: !1,
		className: "font-code",
		value: p.path,
		onChange: (e) => w({ path: e })
	})), b.length > 0 && /* @__PURE__ */ K.createElement("div", { role: "status" }, b.map((e) => /* @__PURE__ */ K.createElement("div", { key: e }, /* @__PURE__ */ K.createElement(u, {
		selectable: !0,
		tone: "danger"
	}, e))))));
}
//#endregion
//#region src/TerminalPanel.tsx
function ln(e) {
	return function() {
		let t = K.useSyncExternalStore(e.editing.subscribe, e.editing.get), n = () => e.editing.set(null);
		return t?.kind === "effect" ? /* @__PURE__ */ K.createElement(tn, {
			key: t.record.slug,
			record: t.record,
			isNew: t.isNew,
			compile: e.compile(),
			onSave: (r) => {
				e.saveEffect(r, t.isNew), n();
			},
			onClose: n
		}) : t?.kind === "endpoint" ? /* @__PURE__ */ K.createElement(cn, {
			key: t.record.slug,
			record: t.record,
			isNew: t.isNew,
			onSave: async (r) => {
				await e.saveEndpoint(r, t.isNew), n();
			},
			onClose: n
		}) : /* @__PURE__ */ K.createElement(un, { deps: e });
	};
}
function un({ deps: e }) {
	let { terminal: t } = e, n = K.useSyncExternalStore(t.subscribe, t.getSnapshot), r = K.useSyncExternalStore(e.focus.subscribe, e.focus.get), [i, a] = K.useState(""), [o, s] = K.useState(0), [c, l] = K.useState(!1), [u, d] = K.useState(0), f = K.useRef(null), p = K.useRef(null), m = K.useRef(!0), h = K.useRef(null), g = q.ui.tokens, _ = q.i18n.useT(), v = K.useMemo(() => c && !n.prompt ? e.suggest(i, o) : null, [
		c,
		n.prompt,
		i,
		o
	]), y = v?.items ?? [], b = y.length > 0;
	K.useEffect(() => {
		f.current?.focus();
	}, [r]), K.useLayoutEffect(() => {
		let e = p.current;
		e && (e.scrollTop = e.scrollHeight);
	}, [n.lines]), K.useEffect(() => {
		let e = p.current;
		if (!e || typeof ResizeObserver > "u") return;
		let t = new ResizeObserver(() => {
			m.current && (e.scrollTop = e.scrollHeight);
		});
		t.observe(e);
		for (let n of Array.from(e.children)) t.observe(n);
		return () => t.disconnect();
	}, [n.lines]), K.useLayoutEffect(() => {
		h.current !== null && f.current && (f.current.setSelectionRange(h.current, h.current), h.current = null);
	});
	let x = (e, t, n) => {
		a(e), s(t), d(0), l(n);
	}, S = (e) => {
		if (!v || !y[e]) return;
		let t = ke(i, v, y[e]);
		h.current = t.cursor, x(t.text, t.cursor, !0);
	}, C = {
		input: g.textSecondary,
		output: g.textPrimary,
		error: g.danger,
		info: g.textMuted
	}, w = (r) => {
		let a = r.ctrlKey || r.metaKey;
		if (b && (r.key === "ArrowDown" || r.key === "ArrowUp")) {
			r.preventDefault();
			let e = r.key === "ArrowDown" ? 1 : -1;
			d((t) => (t + e + y.length) % y.length);
		} else if (b && r.key === "Escape") r.preventDefault(), r.stopPropagation(), l(!1);
		else if (r.key === "Tab" && !r.shiftKey) {
			if (r.preventDefault(), n.prompt) return;
			if (b) S(u);
			else {
				let t = r.currentTarget.selectionStart ?? i.length, n = e.suggest(i, t);
				if (n.items.length === 1) {
					let e = ke(i, n, n.items[0]);
					h.current = e.cursor, x(e.text, e.cursor, !0);
				} else s(t), d(0), l(!0);
			}
		} else if (r.key === "Enter") {
			r.preventDefault();
			let e = i;
			x("", 0, !1), t.submit(e);
		} else if (r.key === "ArrowUp" || r.key === "ArrowDown") {
			if (n.prompt) return;
			r.preventDefault();
			let e = t.historyStep(r.key === "ArrowUp" ? -1 : 1, i);
			h.current = e.length, x(e, e.length, !1);
		} else if (a && !r.shiftKey && !r.altKey && r.key === " ") r.preventDefault(), s(r.currentTarget.selectionStart ?? i.length), l(!0);
		else if (a && !r.shiftKey && !r.altKey && r.key.toLowerCase() === "l") r.preventDefault(), t.clear();
		else if (a && !r.shiftKey && !r.altKey && r.key.toLowerCase() === "c") {
			let e = r.currentTarget;
			if (e.selectionStart !== e.selectionEnd || window.getSelection()?.toString()) return;
			r.preventDefault(), n.busy || n.prompt ? t.cancel() : i && (t.write("input", `${i}^C`), x("", 0, !1));
		}
	}, T = "terminal-suggestions";
	return /* @__PURE__ */ K.createElement("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			height: "100%",
			background: g.surface0,
			fontFamily: g.fontCode,
			fontSize: g.textSm
		},
		onMouseUp: () => {
			window.getSelection()?.toString() || f.current?.focus();
		}
	}, /* @__PURE__ */ K.createElement("div", {
		ref: p,
		role: "log",
		"aria-live": "polite",
		onScroll: (e) => {
			let t = e.currentTarget;
			m.current = t.scrollHeight - t.scrollTop - t.clientHeight <= 2;
		},
		style: {
			flex: 1,
			overflow: "auto",
			padding: "4px 8px",
			userSelect: "text"
		}
	}, n.lines.length === 0 && /* @__PURE__ */ K.createElement("div", { style: { color: g.textMuted } }, _("Terminal. Type help for the commands; Tab takes a suggestion.")), n.lines.map((e) => /* @__PURE__ */ K.createElement("div", {
		key: e.id,
		style: {
			color: C[e.kind],
			whiteSpace: "pre-wrap",
			wordBreak: "break-word",
			minHeight: "1.4em"
		}
	}, e.kind === "input" ? `› ${e.text}` : e.text))), /* @__PURE__ */ K.createElement("label", { style: {
		position: "relative",
		display: "flex",
		alignItems: "center",
		gap: 6,
		padding: "3px 8px",
		borderTop: `1px solid ${g.borderSubtle}`
	} }, b && /* @__PURE__ */ K.createElement(Ft, {
		id: T,
		items: y,
		selected: u,
		side: "above",
		onPick: S
	}), /* @__PURE__ */ K.createElement("span", { style: { color: n.busy && !n.prompt ? g.textMuted : g.accent } }, n.prompt ? n.prompt.label : "›"), /* @__PURE__ */ K.createElement("input", {
		ref: f,
		"aria-label": n.prompt ? n.prompt.label : _("Command"),
		role: "combobox",
		"aria-expanded": b,
		"aria-controls": b ? T : void 0,
		"aria-activedescendant": b ? `${T}-${u}` : void 0,
		"aria-autocomplete": "list",
		type: n.prompt ? "password" : "text",
		autoComplete: "off",
		spellCheck: !1,
		value: i,
		placeholder: n.busy && !n.prompt ? _("Running… Ctrl+C stops it") : "",
		onChange: (e) => x(e.target.value, e.target.selectionStart ?? e.target.value.length, e.target.value.trim() !== ""),
		onSelect: (e) => s(e.currentTarget.selectionStart ?? i.length),
		onBlur: () => l(!1),
		onKeyDown: w,
		style: {
			flex: 1,
			minWidth: 0,
			background: "transparent",
			border: "none",
			outline: "none",
			color: g.textPrimary,
			font: "inherit",
			padding: "2px 0"
		}
	})));
}
//#endregion
//#region src/index.tsx
var dn = {
	direction: "bottom",
	height: 240
}, Q = null, $ = null;
function fn(t, n = mn()) {
	Ue(t);
	let r = new U(null), i = new U(0), a = new U([]), o = new Ve({
		register: (e) => t.registerProcessingStage(e),
		unregister: (e) => t.unregisterProcessingStage(e)
	}), s = [], c = (e) => void s.push(e), l = /* @__PURE__ */ new Set(), u = () => {
		let e = $e(t.settings), n = o.sync(e);
		for (let e of n) l.has(e) || c(e);
		l = new Set(n), a.set(e);
	}, d = Nt(t, o, (e) => r.set(e), u), f = t.settings.get(Tt, []), p = be(d), m = [
		...Object.keys(p),
		"help",
		"clear"
	], h = () => ({
		...Ye(t.commands, d.targets, m),
		...p
	}), g = new we(h, {
		history: Array.isArray(f) ? f.filter((e) => typeof e == "string") : [],
		saveHistory: (e) => t.settings.set(Tt, e)
	});
	c = (e) => g.write("error", e), u();
	for (let e of s) c(e);
	return Q?.(), Q = t.settings.onChange((e) => {
		e === "effects" && u();
	}), t.registerPanel({
		id: P,
		title: "Terminal",
		component: ln({
			terminal: g,
			editing: r,
			focus: i,
			compile: n,
			saveEffect: (e, n) => {
				let r = $e(t.settings);
				et(t.settings, n ? [...r, e] : r.map((t) => t.slug === e.slug ? e : t)), u();
				let i = n ? e.kind === "glsl" ? ` Turn it on with: fx apply ${e.slug}` : ` Run it with: run ${e.slug}` : "";
				g.write("info", `Saved ${e.name}.${i}`);
			},
			saveEndpoint: async (e, n) => {
				let r = new URL(e.url).origin;
				if (!r.includes("{{") && !await t.network.requestAccess(e.url)) throw Error(t.i18n.t("Safelight isn't allowed to reach {origin}; the endpoint wasn't saved.", { origin: r }));
				let i = at(t.settings);
				ot(t.settings, n ? [...i, e] : i.map((t) => t.slug === e.slug ? e : t)), g.write("info", `Saved ${e.name}.${e.auth ? ` Set its key with: api key ${e.slug}` : ""}`);
			},
			suggest: (e, t) => Oe(e, t, {
				commands: h,
				effects: d.effects,
				endpoints: d.endpoints,
				developKeys: d.develop.keys
			})
		}),
		allowBottomDock: !0,
		fill: !0
	}), t.registerPanel({
		id: F,
		title: J,
		component: Ke(a, (e) => o.has(e))
	}), t.registerKeybinding({
		id: se,
		label: "Toggle Terminal",
		category: "General",
		defaultCombo: ce,
		handler: () => {
			t.dock.togglePanel(P, dn), t.dock.isPanelOpen("terminal.panel") && i.set(i.get() + 1);
		}
	}), t.registerSettings(At), $?.(), $ = e(t.commands, g, window), {
		terminal: g,
		editing: r,
		effects: a,
		live: o,
		focus: i
	};
}
function pn() {
	Q?.(), Q = null, $?.(), $ = null;
}
function mn() {
	let e;
	return () => {
		if (e === void 0) try {
			e = me();
		} catch {
			e = null;
		}
		return e;
	};
}
//#endregion
export { F as EFFECTS_PANEL_ID, P as PANEL_ID, dn as TERMINAL_PLACEMENT, se as TOGGLE_ACTION, fn as activate, pn as deactivate };

//# sourceMappingURL=index.js.map