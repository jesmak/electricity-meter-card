/*! electricity-meter-card 2.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Electricity meter card",
    description: "An electricity meter's phases. Current against the main fuse, voltage within its band and power, now and over the last hours.",
    title: "Grid",
    invalid_configuration: "Invalid configuration. Give one to three phases, each with its current sensor.",
    invalid_icon_color: "Invalid icon_color. It must be true or false.",
    removed_options: "The options {options} are no longer used. The card's height comes from a sections view's rows, or from rows elsewhere.",
    total: "Total",
    window: "{hours} h",
    peak_total: "{power} at {time}",
    voltage_now: "{voltage} now",
    voltage_range: "{hours} h: {min}\u2013{max}",
    tip_mean: "{value} on average",
    tip_range: "range {min}\u2013{max}",
    no_reading: "No reading",
    no_data: "No data",
    missing_one: "Sensor not found",
    missing_other: "{count} sensors not found",
    choose_sensor: "Select a current sensor in the card's settings"
  },
  editor: {
    layout: "Layout",
    layout_full: "Full",
    layout_compact: "Compact",
    layout_line: "Line",
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. With no title, no icon and no total power the whole header is hidden.",
    icon: "Icon",
    icon_color: "Colour the icon by state",
    phases: "Phases",
    phases_none: "No phases",
    phase_add: "Add a phase",
    current_missing: "No current sensor",
    move_up: "Move up",
    move_down: "Move down",
    remove: "Remove",
    current: "Current",
    voltage: "Voltage",
    power: "Power",
    name: "Name",
    total_power: "Total power",
    total_power_helper: "The meter's total power. With one phase, the same as the phase's power.",
    fuse: "Main fuse",
    fuse_helper: "Per phase. The current bars and charts are scaled to it.",
    nominal_voltage: "Nominal voltage",
    nominal_voltage_helper: "The allowed voltage band is 10 % either side of it, as EN 50160 allows",
    hours_to_show: "Hours to show",
    hours_to_show_helper: "How far back the charts, the voltage range and the maximums reach",
    show_range: "Show each period's range around its mean",
    compact_chart: "Chart",
    compact_chart_phases: "The phases' power stacked",
    compact_chart_total: "The total power",
    compact_chart_helper: "Stacked needs a power sensor for every phase, otherwise the total power is shown"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "S\xE4hk\xF6mittarikortti",
    description: "S\xE4hk\xF6mittarin vaiheet. Virta p\xE4\xE4sulaketta vasten, j\xE4nnite sallitulla v\xE4lill\xE4 ja teho, nyt ja viime tunteina.",
    title: "S\xE4hk\xF6verkko",
    invalid_configuration: "Virheelliset asetukset. Anna yhdest\xE4 kolmeen vaihetta, kullekin virta-anturi.",
    invalid_icon_color: "Virheellinen icon_color. Sen on oltava true tai false.",
    removed_options: "Asetuksia {options} ei en\xE4\xE4 k\xE4ytet\xE4. Kortin korkeuden antavat osiot-n\xE4kym\xE4n rivit tai muualla rows.",
    total: "Yhteens\xE4",
    window: "{hours} h",
    peak_total: "{power} klo {time}",
    voltage_now: "{voltage} nyt",
    voltage_range: "{hours} h: {min}\u2013{max}",
    tip_mean: "{value} keskim\xE4\xE4rin",
    tip_range: "vaihteluv\xE4li {min}\u2013{max}",
    no_reading: "Ei lukemaa",
    no_data: "Ei tietoja",
    missing_one: "Anturia ei l\xF6ydy",
    missing_other: "{count} anturia ei l\xF6ydy",
    choose_sensor: "Valitse virta-anturi kortin asetuksista"
  },
  editor: {
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_compact: "Tiivis",
    layout_line: "Rivi",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa, kuvaketta ja kokonaistehoa koko otsikkorivi piilotetaan.",
    icon: "Kuvake",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    phases: "Vaiheet",
    phases_none: "Ei vaiheita",
    phase_add: "Lis\xE4\xE4 vaihe",
    current_missing: "Virta-anturi puuttuu",
    move_up: "Siirr\xE4 yl\xF6s",
    move_down: "Siirr\xE4 alas",
    remove: "Poista",
    current: "Virta",
    voltage: "J\xE4nnite",
    power: "Teho",
    name: "Nimi",
    total_power: "Kokonaisteho",
    total_power_helper: "Mittarin kokonaisteho. Yksivaiheisella sama kuin vaiheen teho.",
    fuse: "P\xE4\xE4sulake",
    fuse_helper: "Vaihetta kohden. Virtapalkit ja kaaviot skaalautuvat sen mukaan.",
    nominal_voltage: "Nimellisj\xE4nnite",
    nominal_voltage_helper: "Sallittu j\xE4nnitev\xE4li on 10 % sen kummallakin puolella, kuten EN 50160 sallii",
    hours_to_show: "N\xE4ytett\xE4v\xE4t tunnit",
    hours_to_show_helper: "Kuinka kauas taaksep\xE4in kaaviot, j\xE4nnitev\xE4li ja maksimit ulottuvat",
    show_range: "N\xE4yt\xE4 jakson vaihteluv\xE4li keskiarvon ymp\xE4rill\xE4",
    compact_chart: "Kaavio",
    compact_chart_phases: "Vaiheiden tehot pinottuna",
    compact_chart_total: "Kokonaisteho",
    compact_chart_helper: "Pinottuna vaatii jokaiselle vaiheelle teho-anturin, muuten n\xE4ytet\xE4\xE4n kokonaisteho"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/meter.ts
var DEFAULT_ICON = "mdi:transmission-tower";
var DEFAULT_FUSE = 25;
var DEFAULT_NOMINAL_VOLTAGE = 230;
var DEFAULT_HOURS = 24;
var WARN_SHARE = 0.6;
var ALERT_SHARE = 0.8;
var VOLTAGE_TOLERANCE = 0.1;
var VOLTAGE_MARGIN = 0.02;
var VOLTAGE_SCALE = 0.13;
var SHORT_TERM_HOURS = 48;
var FACTORS = {
  current: { A: 1, mA: 1e-3 },
  voltage: { V: 1, mV: 1e-3, kV: 1e3 },
  power: { kW: 1, W: 1e-3, MW: 1e3, mW: 1e-6 }
};
function reading(state, kind) {
  if (!state) return null;
  const value = Number(state.state);
  if (state.state === "" || !Number.isFinite(value)) return null;
  const unit = state.attributes.unit_of_measurement;
  if (unit === void 0 || unit === null || unit === "") return value;
  const factor = FACTORS[kind][String(unit)];
  return factor === void 0 ? null : value * factor;
}
var STATISTIC_UNITS = { electric_current: "A", voltage: "V", power: "kW" };
function level(value, max) {
  const share2 = max > 0 ? value / max : 0;
  return share2 >= ALERT_SHARE ? "alert" : share2 >= WARN_SHARE ? "warn" : "ok";
}
function voltageLevel(voltage, nominal) {
  const low = nominal * (1 - VOLTAGE_TOLERANCE);
  const high = nominal * (1 + VOLTAGE_TOLERANCE);
  if (voltage < low || voltage > high) return "alert";
  return voltage < low * (1 + VOLTAGE_MARGIN) || voltage > high * (1 - VOLTAGE_MARGIN) ? "warn" : "ok";
}
function maxPower(phases, fuse, nominal) {
  return phases * fuse * nominal / 1e3;
}
function periodsOf(rows) {
  return (rows ?? []).filter((row) => typeof row.mean === "number" && Number.isFinite(row.mean)).map((row) => ({ start: row.start, mean: row.mean, min: row.min ?? row.mean, max: row.max ?? row.mean })).sort((a3, b3) => a3.start - b3.start);
}
function periodOf(hours) {
  return hours <= SHORT_TERM_HOURS ? { name: "5minute", ms: 5 * 6e4 } : { name: "hour", ms: 36e5 };
}
function peakOf(periods) {
  let peak;
  for (const period of periods) if (!peak || period.max > peak.max) peak = period;
  return peak;
}
function rangeOf(periods, now) {
  const values = [...periods.flatMap((p3) => [p3.min, p3.max]), ...now === null ? [] : [now]];
  return values.length ? { min: Math.min(...values), max: Math.max(...values) } : void 0;
}
function runsOf(periods, periodMs) {
  const runs = [];
  for (const period of periods) {
    const run = runs[runs.length - 1];
    const last = run?.[run.length - 1];
    if (run && last && period.start - last.start <= periodMs * 1.5) run.push(period);
    else runs.push([period]);
  }
  return runs;
}
function chartRuns(periods, periodMs, start, now, live) {
  const runs = runsOf(periods, periodMs).map(
    (run) => run.length > 1 ? run.map((p3) => ({ at: p3.start + periodMs / 2, mean: p3.mean, min: p3.min, max: p3.max })) : [
      { at: run[0].start, mean: run[0].mean, min: run[0].min, max: run[0].max },
      { at: run[0].start + periodMs, mean: run[0].mean, min: run[0].min, max: run[0].max }
    ]
  );
  const first = runs[0]?.[0];
  if (first && periods[0].start <= start + periodMs) runs[0].unshift({ ...first, at: start });
  const lastRun = runs[runs.length - 1];
  const last = periods[periods.length - 1];
  if (lastRun && last && live !== null && last.start + periodMs >= now - 2 * periodMs) {
    lastRun.push({ at: now, mean: live, min: live, max: live });
  }
  return runs;
}
function share(value, low, high) {
  return high > low ? Math.min(1, Math.max(0, (value - low) / (high - low))) : 0;
}
function gridStep(fuse) {
  return fuse > 40 ? 10 : 5;
}
function stackOf(series) {
  const starts = (series[0] ?? []).map((p3) => p3.start).filter((start) => series.every((s4) => s4.some((p3) => p3.start === start)));
  const below = new Map(starts.map((start) => [start, 0]));
  return series.map((periods) => {
    const means = new Map(periods.map((p3) => [p3.start, p3.mean]));
    return starts.map((start) => {
      const lower = below.get(start);
      const upper = lower + Math.max(0, means.get(start));
      below.set(start, upper);
      return { start, lower, upper };
    });
  });
}
function iconOf(config) {
  return (config.icon ?? DEFAULT_ICON).trim();
}
function totalPowerOf(config) {
  return config.power || (config.phases.length === 1 ? config.phases[0].power : void 0);
}
function stackedOf(config) {
  return (config.compact_chart !== "total" || !totalPowerOf(config)) && config.phases.every((phase) => phase.power);
}
function statisticIdsOf(config, layout) {
  const ids = config.phases.flatMap((p3) => [
    p3.current,
    layout === "full" ? p3.voltage : void 0,
    layout === "full" || layout === "compact" && stackedOf(config) ? p3.power : void 0
  ]);
  return [...new Set([...ids, layout === "line" ? void 0 : totalPowerOf(config)].filter((id) => Boolean(id)))];
}

// src/size.ts
var LAYOUTS = ["full", "compact", "line"];
var ROW = 56;
var ROW_GAP = 8;
var PART_GAP = 8;
var EDGES = 2 * 16 + 2 * 1;
var HEADER = 32;
var TOTAL = 8 + 3 + 15;
var PHASE_EDGE = 1 + 8;
var VOLTAGE = 15 + 4 + 8 + 6;
var NAME_CURRENT = 20 + 2 + 25;
var LINE = 16;
var PEAK_GAP = 6;
var LAST_LINE_TRIM = 5;
var CHART_LEAST = 40;
var CHART_DEFAULT = 80;
var CHIPS = 26;
function hasTotal(phases, power) {
  return Boolean(power) || phases.every((phase) => phase.power);
}
function numbersOf(phase) {
  return NAME_CURRENT + (phase.power ? LINE : 0) + PEAK_GAP + LINE + (phase.power ? LINE : 0) - LAST_LINE_TRIM;
}
function fullContent(phases, chart, total = true, header = true) {
  const each = phases.map((phase) => PART_GAP + PHASE_EDGE + Math.max(numbersOf(phase), (phase.voltage ? VOLTAGE : 0) + chart));
  const parts = EDGES + (header ? HEADER : 0) + (total ? PART_GAP + TOTAL : 0) + each.reduce((sum, h3) => sum + h3, 0);
  return header ? parts : parts - PART_GAP;
}
function compactContent(chart) {
  return EDGES + HEADER + PART_GAP + 8 + PART_GAP + chart + PART_GAP + CHIPS;
}
function leastHeight(layout, phases, total = true, header = true) {
  if (layout === "line") return ROW;
  return layout === "compact" ? compactContent(CHART_LEAST) : fullContent(phases, CHART_LEAST, total, header);
}
function rowsFor(pixels) {
  return Math.ceil((pixels + ROW_GAP) / (ROW + ROW_GAP) - 1e-9);
}
function heightOf(rows) {
  return rows * (ROW + ROW_GAP) - ROW_GAP;
}
function rowRange(layout, phases, total = true, header = true) {
  if (layout === "line") return { least: 1, preferred: 1 };
  if (layout === "compact") {
    const least2 = rowsFor(compactContent(CHART_LEAST));
    return { least: least2, preferred: least2 };
  }
  const least = rowsFor(fullContent(phases, CHART_LEAST, total, header));
  return { least, preferred: Math.max(least, rowsFor(fullContent(phases, CHART_DEFAULT, total, header))) };
}
function rowsOf(layout, phases, given, total = true, header = true) {
  const { least, preferred } = rowRange(layout, phases, total, header);
  if (layout === "line") return 1;
  return given === void 0 ? preferred : Math.max(least, Math.round(given));
}

// src/editor.ts
var MAX_PHASES = 3;
var sensor = (device_class) => ({ entity: { filter: { domain: "sensor", device_class } } });
function topSchema(config, text) {
  return [
    layoutField(LAYOUTS, text),
    { name: "title", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    ...iconOf(config) ? [{ name: "icon_color", selector: { boolean: {} } }] : []
  ];
}
function phaseSchema(layout) {
  return [
    { name: "current", required: true, selector: sensor("current") },
    ...layout === "full" ? [{ name: "voltage", selector: sensor("voltage") }] : [],
    { name: "power", selector: sensor("power") },
    { name: "name", selector: { text: {} } }
  ];
}
function restSchema(layout, text) {
  const box = (unit, max) => ({ number: { min: 1, max, mode: "box", unit_of_measurement: unit } });
  return [
    { name: "total_power", selector: sensor("power") },
    { name: "fuse", selector: box("A", 1e3) },
    ...layout === "full" ? [{ name: "nominal_voltage", selector: box("V", 1e3) }] : [],
    { name: "hours_to_show", selector: box("h", 168) },
    ...layout === "full" ? [{ name: "show_range", selector: { boolean: {} } }] : [],
    ...layout === "compact" ? [dropdown("compact_chart", ["phases", "total"], text)] : []
  ];
}
var DEFAULTS = {
  layout: "full",
  icon: DEFAULT_ICON,
  icon_color: true,
  fuse: DEFAULT_FUSE,
  nominal_voltage: DEFAULT_NOMINAL_VOLTAGE,
  hours_to_show: DEFAULT_HOURS,
  show_range: true,
  compact_chart: "phases"
};
var empty = (value) => value === void 0 || value === null || String(value) === "";
function formData(config) {
  const { power, ...rest } = config;
  return { ...DEFAULTS, ...rest, total_power: power };
}
function configOf(data, phases) {
  const { total_power: power, ...rest } = data;
  const config = { ...rest, icon: rest.icon ?? "", power, phases };
  for (const [key, value] of Object.entries(DEFAULTS)) if (config[key] === value) delete config[key];
  for (const key of ["power", "fuse", "nominal_voltage", "hours_to_show"]) if (empty(config[key])) delete config[key];
  if (config.title == null) delete config.title;
  return config;
}
function tidyPhase(phase) {
  const kept = Object.fromEntries(Object.entries(phase).filter(([, value]) => !empty(value)));
  return { current: "", ...kept };
}
var ElectricityMeterCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:electricity-meter-card", phases: [] };
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config, phases: [...config.phases ?? []] };
  }
  get layoutName() {
    return this.config.layout ?? "full";
  }
  render() {
    if (!this.hass) return A;
    const text = (key) => this.text(key);
    const form = (schema) => b2`<ha-form
                .hass=${this.hass}
                .data=${formData(this.config)}
                .schema=${schema}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => helperOf(text, entry.name, text("common.title"))}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
    return b2`${form(topSchema(this.config, text))} ${this.phaseList()} ${form(restSchema(this.layoutName, text))}`;
  }
  /** The phases, each a row that opens its sensors under it. A fourth can't be added. */
  phaseList() {
    const phases = this.config.phases ?? [];
    const row = (phase, index) => {
      const open = this.open === index;
      return {
        icon: "mdi:sine-wave",
        title: phase.name || `L${index + 1}`,
        sub: phase.current || this.text("editor.current_missing"),
        open,
        toggle: () => this.open = open ? void 0 : index,
        tools: editorTools(
          index,
          phases.length,
          { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") },
          (by) => this.movePhase(index, by),
          () => this.removePhase(index)
        ),
        form: () => b2`<ha-form
                        .hass=${this.hass}
                        .data=${phase}
                        .schema=${phaseSchema(this.layoutName)}
                        .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                        @value-changed=${(event) => this.setPhase(index, event.detail.value)}
                    ></ha-form>`
      };
    };
    return b2`<div class=${phases.length >= MAX_PHASES ? "full-list" : ""}>
            ${editorList(
      phases.map(row),
      { heading: this.text("editor.phases"), none: this.text("editor.phases_none"), add: this.text("editor.phase_add") },
      () => this.addPhase()
    )}
        </div>`;
  }
  setPhase(index, value) {
    const phases = [...this.config.phases ?? []];
    const before = phases[index];
    phases[index] = tidyPhase(value);
    this.commit({ ...this.config, phases }, typedOnly(phases[index], before, ["name"]));
  }
  movePhase(index, by) {
    const phases = [...this.config.phases ?? []];
    const target = index + by;
    if (target < 0 || target >= phases.length) return;
    [phases[index], phases[target]] = [phases[target], phases[index]];
    if (this.open === index) this.open = target;
    else if (this.open === target) this.open = index;
    this.commit({ ...this.config, phases });
  }
  removePhase(index) {
    const phases = (this.config.phases ?? []).filter((_2, i5) => i5 !== index);
    if (this.open === index) this.open = void 0;
    else if (this.open !== void 0 && this.open > index) this.open -= 1;
    this.commit({ ...this.config, phases });
  }
  addPhase() {
    const phases = this.config.phases ?? [];
    if (phases.length >= MAX_PHASES) return;
    this.open = phases.length;
    this.commit({ ...this.config, phases: [...phases, { current: "" }] });
  }
  valueChanged(event) {
    const config = configOf(event.detail.value, this.config.phases ?? []);
    this.commit({ ...config, type: this.config.type }, typedOnly(config, this.config, ["title"]));
  }
  commit(config, typed = false) {
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
ElectricityMeterCardEditor.styles = [
  editorListStyle,
  i`
            /* Three phases are the most a meter has. */
            .full-list .editor-add {
                display: none;
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], ElectricityMeterCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], ElectricityMeterCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], ElectricityMeterCardEditor.prototype, "open", 2);
ElectricityMeterCardEditor = __decorateClass([
  t3("electricity-meter-card-editor")
], ElectricityMeterCardEditor);

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}

// src/electricity-meter-card.ts
console.info(
  `%c  ELECTRICITY-METER-CARD 
%c  ${"2.0.0"}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "electricity-meter-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/electricity-meter-card",
  preview: true
});
var REFETCH_SHORT_MS = 5 * 6e4;
var REFETCH_LONG_MS = 15 * 6e4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step"];
var NARROW_PX = 400;
var PLATE_GAP = 6;
var TIP_GAP = 6;
var TIP_EDGE = 4;
var MESSAGE_PX = 52;
var MAX_ICON = "mdi:format-vertical-align-top";
var ElectricityMeterCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.periods = /* @__PURE__ */ new Map();
    this.narrow = false;
    this.titleFits = true;
    this.legendFits = true;
    this.lowCharts = false;
    this.periodsFor = "";
    this.fetchedFor = "";
    this.fetchedAt = 0;
    this.fetching = false;
    /** The number formats by language and decimals, and the time format, as a redraw writes dozens of both. */
    this.formats = /* @__PURE__ */ new Map();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.tapElsewhere = (event) => {
      const plots = [...this.renderRoot.querySelectorAll(".plot")];
      if (!event.composedPath().some((target) => plots.includes(target))) this.hideTip();
    };
    this.hideTip = () => {
      for (const part of this.renderRoot.querySelectorAll("ha-card > .look-tip, ha-card > .marker")) part.hidden = true;
    };
  }
  static getConfigElement() {
    return document.createElement("electricity-meter-card-editor");
  }
  /**
   * The first meter that has a current sensor per phase, by its sensors' names ending in 1, 2 and 3, or else any current
   * sensor alone, or one phase with none picked yet.
   */
  static getStubConfig(hass) {
    const currents = Object.values(hass?.states ?? {}).filter((state) => state?.attributes.device_class === "current").map((state) => state.entity_id).sort();
    const three = currents.find(
      (id) => id.endsWith("1") && currents.includes(`${id.slice(0, -1)}2`) && currents.includes(`${id.slice(0, -1)}3`)
    );
    const ids = three ? [1, 2, 3].map((n5) => `${three.slice(0, -1)}${n5}`) : currents.slice(0, 1);
    return { phases: (ids.length ? ids : [""]).map((current) => ({ current })) };
  }
  setConfig(config) {
    const lang = browserLanguage();
    const removed = REMOVED_OPTIONS.filter((option) => config && option in config);
    if (removed.length) throw new Error(translate(lang, "common.removed_options").replace("{options}", removed.join(", ")));
    const phases = config?.phases;
    const number = (value) => value == null || typeof value === "number" && Number.isFinite(value) && value > 0;
    if (!config || !Array.isArray(phases) || phases.length < 1 || phases.length > 3 || // A phase whose current sensor is still to be picked, as in the editor, shows no reading rather than an error.
    phases.some((phase) => !phase || typeof phase.current !== "string") || !number(config.fuse) || !number(config.nominal_voltage) || !number(config.hours_to_show) || !number(config.rows) || !number(config.height) || config.layout !== void 0 && !LAYOUTS.includes(config.layout) || config.compact_chart !== void 0 && !["phases", "total"].includes(config.compact_chart)) {
      throw new Error(translate(lang, "common.invalid_configuration"));
    }
    if (config.icon_color != null && typeof config.icon_color !== "boolean")
      throw new Error(translate(lang, "common.invalid_icon_color"));
    this.config = { ...config, phases: phases.map((phase) => ({ ...phase })) };
    if (config.title != null) this.config.title = String(config.title);
  }
  get layoutName() {
    return this.config?.layout ?? "full";
  }
  /** The rows the layout tab sets in a sections view, or `rows` in YAML elsewhere. */
  get givenRows() {
    const rows = this.config?.grid_options?.rows;
    if (this.layout === "grid" && typeof rows === "number") return rows;
    return this.config?.rows;
  }
  get rows() {
    return rowsOf(this.layoutName, this.config?.phases ?? [], this.givenRows, this.hasTotal, this.hasHeader);
  }
  /** A `height` in pixels, raised to what the content needs, while the layout tab's rows don't hold the card. The line has none. */
  get pixels() {
    const height = this.config?.height;
    if (height === void 0 || this.layoutName === "line") return void 0;
    if (this.layout === "grid" && typeof this.config?.grid_options?.rows === "number") return void 0;
    return Math.max(height, leastHeight(this.layoutName, this.config?.phases ?? [], this.hasTotal, this.hasHeader));
  }
  /** The card's height in pixels: a `height`, or its rows. */
  get heightPx() {
    return this.pixels ?? heightOf(this.rows);
  }
  /** The card's height in 50 px units, as Home Assistant counts it, a pixel less so its own rounding takes no row more. */
  getCardSize() {
    return (this.heightPx - 1) / 50;
  }
  getGridOptions() {
    if (this.layoutName === "line") return { columns: 12, min_columns: 12, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
    const { least } = rowRange(this.layoutName, this.config?.phases ?? [], this.hasTotal, this.hasHeader);
    const rows = this.pixels === void 0 ? this.rows : rowsFor(this.pixels);
    return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: least };
  }
  get fuse() {
    return this.config?.fuse ?? DEFAULT_FUSE;
  }
  get nominal() {
    return this.config?.nominal_voltage ?? DEFAULT_NOMINAL_VOLTAGE;
  }
  get hours() {
    return this.config?.hours_to_show ?? DEFAULT_HOURS;
  }
  get maxKw() {
    return maxPower(this.config?.phases.length ?? 1, this.fuse, this.nominal);
  }
  /** The total power's sensor: the configured one, or with one phase that phase's power. */
  get totalPower() {
    return this.config ? totalPowerOf(this.config) : void 0;
  }
  /** Whether there is a total power to show. Without one the card leaves the total out and charts the phases' currents. */
  get hasTotal() {
    return hasTotal(this.config?.phases ?? [], this.config?.power);
  }
  /** The title, the card's own when the option is left out. A title of only spaces is none. */
  get shownTitle() {
    return (this.config?.title ?? this.text("common.title")).trim();
  }
  /** Whether there is anything for the header row: the total, a title or an icon. */
  get hasHeader() {
    return this.hasTotal || this.shownTitle !== "" || this.config !== void 0 && iconOf(this.config) !== "";
  }
  /** Whether the compact chart stacks the phases' power, as `stackedOf` has it. */
  get stacked() {
    return this.config ? stackedOf(this.config) : false;
  }
  get watched() {
    const phases = this.config?.phases ?? [];
    return [...phases.flatMap((p3) => [p3.current, p3.voltage, p3.power]), this.totalPower].filter(Boolean);
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => {
      const every = periodOf(this.hours).name === "5minute" ? REFETCH_SHORT_MS : REFETCH_LONG_MS;
      if (Date.now() - this.fetchedAt >= every) this.fetchedFor = "";
      this.requestUpdate();
    }, 6e4);
    document.addEventListener("pointerdown", this.tapElsewhere, true);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    document.removeEventListener("pointerdown", this.tapElsewhere, true);
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
  }
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass");
    if (!old || !this.hass || old.language !== this.hass.language) return true;
    return this.watched.some((entity) => old.states[entity] !== this.hass.states[entity]) || !this.fetchedFor;
  }
  /** The sensors whose statistics the layout shows, comma-separated. */
  get statisticIds() {
    return this.config ? statisticIdsOf(this.config, this.layoutName).join(",") : "";
  }
  /** What the statistics are fetched for: the sensors and the window. */
  get fetchKey() {
    return `${this.statisticIds}|${this.hours}`;
  }
  /**
   * A sensor's periods, only while they were fetched for the sensors and window set now, so a change never draws old ones.
   * A sensor that is gone has none, though the recorder still has its history.
   */
  series(id) {
    return id && this.hass?.states[id] && this.periodsFor === this.fetchKey && this.periods.get(id) || [];
  }
  willUpdate() {
    if (!this.hass || !this.config) return;
    if (this.fetchKey !== this.fetchedFor && !this.fetching) void this.fetchPeriods(this.fetchKey, this.statisticIds);
  }
  /** The recorder's mean, lowest and highest value of each sensor shown over the window. */
  async fetchPeriods(key, ids) {
    if (!this.hass) return;
    if (!ids) {
      this.fetchedFor = key;
      return;
    }
    this.fetching = true;
    const now = Date.now();
    try {
      const rows = await this.hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(now - this.hours * 36e5).toISOString(),
        statistic_ids: ids.split(","),
        period: periodOf(this.hours).name,
        types: ["mean", "min", "max"],
        units: STATISTIC_UNITS
      });
      this.periods = new Map(Object.entries(rows).map(([id, list]) => [id, periodsOf(list)]));
      this.periodsFor = key;
    } catch (error) {
      console.warn("electricity-meter-card: no statistics", error);
      if (this.periodsFor !== key) {
        this.periodsFor = key;
        this.periods = /* @__PURE__ */ new Map();
      }
    } finally {
      this.fetchedFor = key;
      this.fetchedAt = now;
      this.fetching = false;
      if (key !== this.fetchKey) this.requestUpdate();
    }
  }
  updated() {
    const card = this.renderRoot.querySelector("ha-card");
    if (card) this.resizes?.observe(card);
    this.measureSoon();
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => this.measure());
  }
  /**
   * The card's width decides its padding, in the line whether the title fits whole, and in the compact chart whether the
   * legend fits beside the window, where the phases' chips name the colours anyway. The title and the legend are hidden
   * rather than taken out, so each keeps its width while measured and the card doesn't switch back and forth. The lowest
   * chart's height decides how a message is laid out in them all.
   */
  measure() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card || !card.offsetWidth) return;
    const narrow = card.offsetWidth < NARROW_PX;
    if (narrow !== this.narrow) this.narrow = narrow;
    const title = card.querySelector(".line-title");
    const fits = !title || title.scrollWidth <= title.clientWidth;
    if (fits !== this.titleFits) this.titleFits = fits;
    const low = [...card.querySelectorAll(".plot")].some((plot) => plot.clientHeight < MESSAGE_PX);
    if (low !== this.lowCharts) this.lowCharts = low;
    const legend = card.querySelector(".key-legend");
    if (legend) {
      const plot = legend.closest(".plot");
      const scale = plot.querySelector(".scale");
      const windowPlate = plot.querySelector(".window");
      const room = plot.clientWidth - scale.offsetLeft - scale.offsetWidth - 2 * PLATE_GAP - 3;
      const legendFits = windowPlate.offsetWidth + PLATE_GAP + legend.offsetWidth <= room;
      if (legendFits !== this.legendFits) this.legendFits = legendFits;
    }
  }
  render() {
    if (!this.config || !this.hass) return A;
    const style = `height: ${this.heightPx}px`;
    const narrow = this.narrow ? "narrow" : "";
    const trouble = this.trouble();
    if (trouble) {
      if (this.layoutName === "line")
        return b2`<ha-card class="line"><div class="look-line look-line-inset">${trouble}</div></ha-card>`;
      return b2`<ha-card class=${narrow} style=${style}>${this.header(false)} ${trouble}</ha-card>`;
    }
    if (this.layoutName === "line") return this.line();
    const now = Date.now();
    const start = now - this.hours * 36e5;
    const phases = this.config.phases;
    if (this.layoutName === "compact") {
      return b2`<ha-card class="compact ${narrow}" style=${style}>
                ${this.header()}
                ${this.hasTotal ? b2`${this.totalBar(false)} ${this.totalChart(start, now)}` : this.currentChart(start, now)}
                <div class="chips">${phases.map((phase, index) => this.chip(phase, index))}</div>
                ${this.popup()}
            </ha-card>`;
    }
    return b2`<ha-card class="full ${narrow}" style=${style}>
            ${this.header()} ${this.hasTotal ? this.totalBar(true) : A}
            ${phases.map((phase, index) => this.phase(phase, index, index === phases.length - 1, start, now))} ${this.popup()}
        </ha-card>`;
  }
  /** The sensors whose readings the layout shows, the voltages in the full layout only, and the phases' power where it is drawn or added up. */
  get shown() {
    const { phases, power } = this.config;
    const full = this.layoutName === "full";
    const powers = full || this.layoutName === "compact" && this.stacked || !power && this.hasTotal;
    const ids = phases.flatMap((p3) => [p3.current, full ? p3.voltage : void 0, powers ? p3.power : void 0]);
    return [...new Set([...ids, power].filter((id) => Boolean(id)))];
  }
  /** Those of the sensors Home Assistant doesn't have. */
  missing(ids) {
    return ids.filter((id) => Boolean(id) && !this.hass.states[id]);
  }
  /** What keeps the card from showing anything: no sensor chosen yet, or none of the chosen ones there. */
  trouble() {
    const beside = this.layoutName === "line";
    const shown = this.shown;
    if (!shown.length) return problem("setup", this.text("common.choose_sensor"), { beside });
    const missing = this.missing(shown);
    return missing.length === shown.length ? problem("missing", this.missingText(missing), { ids: missing, beside }) : void 0;
  }
  missingText(ids) {
    return ids.length === 1 ? this.text("common.missing_one") : this.format("common.missing_other", { count: this.number(ids.length, 0) });
  }
  /** What a chart without periods says: its sensors not chosen or not there, or nothing in the recorder. Otherwise nothing. */
  chartMessage(ids, periods) {
    if (periods.length) return void 0;
    const beside = this.lowCharts;
    if (!ids.some(Boolean)) return problem("setup", this.text("common.choose_sensor"), { beside });
    const missing = this.missing(ids);
    if (missing.length) return problem("missing", this.missingText(missing), { ids: missing, beside });
    if (this.periodsFor !== this.fetchKey) return void 0;
    return nothingToShow("mdi:chart-line", this.text("common.no_data"), { middle: true, beside });
  }
  /** An info button with the IDs of those of the sensors that are missing, or nothing. */
  missingInfo(ids) {
    const missing = this.missing(ids);
    return missing.length ? idsInfo(missing) : A;
  }
  popup() {
    return b2`<div class="marker" hidden></div>
            <div class="look-tip" role="tooltip" hidden></div>`;
  }
  /** The sensors the total comes from. */
  get totalSensors() {
    return this.totalPower ? [this.totalPower] : this.config.phases.map((phase) => phase.power);
  }
  /** The total power now: the total sensor's, or with none the phases' power added up when every phase has one. */
  total() {
    const states = this.hass.states;
    const phases = this.config.phases;
    if (this.totalPower) return reading(states[this.totalPower], "power");
    if (!phases.every((p3) => p3.power)) return null;
    return phases.reduce((sum, p3) => {
      const value = reading(states[p3.power], "power");
      return sum === null || value === null ? null : sum + value;
    }, 0);
  }
  /** How loaded the meter is: the total against what the fuse allows, or without a total the most loaded phase. */
  overallLevel() {
    if (this.hasTotal) {
      const total = this.total();
      return total === null ? "" : level(total, this.maxKw);
    }
    const currents = this.config.phases.map((phase) => phase.current ? reading(this.hass.states[phase.current], "current") : null);
    const known = currents.filter((current) => current !== null);
    return known.length ? level(Math.max(...known), this.fuse) : "";
  }
  /** The card's icon, in the colour of how loaded the meter is unless the user has turned that off, or nothing for an emptied icon. */
  disc() {
    const icon = iconOf(this.config);
    if (!icon) return A;
    const state = this.config.icon_color === false ? "" : this.overallLevel();
    return b2`<span class="look-disc" style=${state ? `--look-state: var(--em-${state})` : A}
            ><ha-icon icon=${icon}></ha-icon
        ></span>`;
  }
  /**
   * The title, its icon in a disc, and the total power at the right, which opens the total power's sensor. Nothing when
   * there is none of them. `readings` is off while a problem keeps the card from showing any.
   */
  header(readings = true) {
    const total = this.total();
    const title = this.shownTitle;
    const withTotal = readings && this.hasTotal;
    if (!title && !withTotal && !iconOf(this.config)) return A;
    return b2`<div class="look-header">
            ${this.disc()}
            <span class="look-title" title=${title}>${title}</span>
            ${withTotal ? b2`${this.missingInfo(this.totalSensors)}${this.opener(
      this.totalPower,
      this.text("common.total"),
      b2`<span class="big">${total === null ? "\u2013" : this.number(total, 2)}<small>kW</small></span>`,
      "total-now"
    )}` : A}
        </div>`;
  }
  /** The total's bar against the most the fuse allows, its maximum as a tick, and in the full layout its labels under it. */
  totalBar(labels) {
    const total = this.total();
    const max = this.maxKw;
    const peak = this.totalPower ? peakOf(this.series(this.totalPower)) : void 0;
    const top = Math.max(peak?.max ?? 0, total ?? 0);
    return b2`<div class="total">
            <div class="meter">
                <div class="clip">
                    <div class="fill ${total === null ? "" : level(total, max)}" style="width: ${this.fillSize(total, max)}"></div>
                </div>
                ${peak ? b2`<div class="tick ${level(top, max)}" style="left: ${this.fillSize(top, max)}"></div>` : A}
            </div>
            ${labels ? b2`<div class="labels">
                          <span
                              >${peak ? b2`${this.maxIcon()}${this.format("common.peak_total", {
      power: `${this.number(top, 1)} kW`,
      time: this.time(peak.max >= (total ?? 0) ? peak.start : Date.now())
    })}` : A}</span
                          >
                          <span>${this.number(max, 1)} kW</span>
                      </div>` : A}
        </div>`;
  }
  maxIcon() {
    return b2`<ha-icon class="max-icon" icon=${MAX_ICON}></ha-icon>`;
  }
  phase(phase, index, last, start, now) {
    const states = this.hass.states;
    const current = phase.current ? reading(states[phase.current], "current") : null;
    const power = phase.power ? reading(states[phase.power], "power") : null;
    const currents = this.series(phase.current);
    const top = Math.max(peakOf(currents)?.max ?? 0, current ?? 0);
    const topLevel = level(top, this.fuse);
    const powerPeak = peakOf(this.series(phase.power))?.max ?? null;
    const powerTop = powerPeak === null && power === null ? null : Math.max(powerPeak ?? 0, power ?? 0);
    const name = phase.name || `L${index + 1}`;
    const peaks = currents.length || current !== null;
    const numbers = b2`<span class="name" title=${name}><span class="name-text">${name}</span></span>
            <span class="current ${current === null ? "" : level(current, this.fuse)}"
                >${current === null ? "\u2013" : `${this.number(current, 1)} A`}</span
            >
            ${this.missing([phase.power]).length ? b2`<span class="sub gone">– ${this.missingInfo([phase.power])}</span>` : phase.power ? b2`<span class="sub">${power === null ? "\u2013" : this.power(power)}</span>` : A}
            ${peaks ? b2`<span class="sub peak ${topLevel === "ok" ? "" : topLevel}">${this.maxIcon()}${this.number(top, 1)} A</span>` : A}
            ${peaks && powerTop !== null ? b2`<span class="sub">${this.maxIcon()}${this.power(powerTop)}</span>` : A}`;
    return b2`<div class="phase" style="--em-phase: var(--em-phase-${index + 1})">
            ${this.opener(phase.current, name, numbers, "now")}
            <div class="vbar">
                <div class="clip">
                    <div
                        class="fill ${current === null ? "" : level(current, this.fuse)}"
                        style="height: ${this.fillSize(current, this.fuse)}"
                    ></div>
                </div>
                ${currents.length ? b2`<div class="tick ${topLevel}" style="bottom: ${this.fillSize(top, this.fuse)}"></div>` : A}
            </div>
            ${phase.voltage ? this.voltage(phase.voltage) : A} ${this.chart(phase, name, currents, start, now, last)}
        </div>`;
  }
  /**
   * A part that stands for a sensor, whose details a click opens, or the part alone without a sensor that is there. The
   * clicks are taken by the whole part, so a tooltip in it takes none away. The button in it is for the keyboard, whose
   * click ends up here too.
   */
  opener(entity, label, content, part) {
    if (!entity || !this.hass.states[entity]) return b2`<div class=${part}>${content}</div>`;
    return b2`<div class="${part} tap" @click=${() => this.open(entity)}>
            <button class="cover" type="button" aria-label=${label}></button>${content}
        </div>`;
  }
  open(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  /** The hours inside a chart along its bottom: the window's start, its quarters and now. */
  axis(start, now) {
    const hour = (at) => String(new Date(at).getHours()).padStart(2, "0");
    return b2`<div class="look-axis-in">
            ${[0, 1, 2, 3, 4].map((q) => b2`<span class="look-plate" style="left: ${q * 25}%">${hour(start + (now - start) * q / 4)}</span>`)}
        </div>`;
  }
  /** The plot's handlers for its popup: the pointer over it, a tap that pins it, and leaving it. */
  plotEvents(chart, start, span) {
    return {
      move: (event) => this.tip(event, chart, start, span),
      leave: (event) => event.pointerType !== "touch" && this.hideTip()
    };
  }
  chart(phase, name, currents, start, now, last) {
    const period = periodOf(this.hours).ms;
    const span = now - start;
    const x2 = (p3) => ((p3.at - start) / span * 100).toFixed(2);
    const y3 = (value) => ((1 - share(value, 0, this.fuse)) * 100).toFixed(2);
    const live = phase.current ? reading(this.hass.states[phase.current], "current") : null;
    const runs = chartRuns(currents, period, start, now, live);
    const step = gridStep(this.fuse);
    const lines = [];
    for (let amps = step; amps < this.fuse; amps += step)
      lines.push(w`<line class="grid" x1="0" x2="100" y1=${y3(amps)} y2=${y3(amps)} />`);
    for (const quarter of [1, 2, 3]) lines.push(w`<line class="grid" y1="0" y2="100" x1=${quarter * 25} x2=${quarter * 25} />`);
    const voltages = this.series(phase.voltage);
    const chart = {
      periods: currents,
      max: this.fuse,
      lines: (p3, end) => {
        const voltage = voltages.find((v2) => v2.start === p3.start);
        return [
          `${name} \xB7 ${this.time(p3.start)}\u2013${this.time(end)}`,
          this.format("common.tip_mean", { value: `${this.number(p3.mean, 1)} A` }),
          this.format("common.tip_range", { min: this.number(p3.min, 1), max: `${this.number(p3.max, 1)} A` }),
          ...voltage ? [`${this.number(voltage.mean, 0)} V (${this.number(voltage.min, 0)}\u2013${this.number(voltage.max, 0)})`] : []
        ];
      }
    };
    const on = this.plotEvents(chart, start, span);
    const message2 = this.chartMessage([phase.current], currents);
    if (message2) return b2`<div class="look-plot plot empty">${message2}</div>`;
    return b2`<div
            class="look-plot plot"
            @pointermove=${on.move}
            @pointerdown=${on.move}
            @pointerleave=${on.leave}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                ${lines}
                ${this.config.show_range !== false ? runs.map(
      (run) => w`<path class="range" d="M${run.map((p3) => `${x2(p3)},${y3(p3.max)}`).join("L")}L${[...run].reverse().map((p3) => `${x2(p3)},${y3(p3.min)}`).join("L")}Z" />`
    ) : A}
                ${runs.map((run) => w`<polyline class="mean" points=${run.map((p3) => `${x2(p3)},${y3(p3.mean)}`).join(" ")} />`)}
            </svg>
            <span class="look-plate scale">${this.number(this.fuse, 0)} A</span> ${last ? this.axis(start, now) : A}
        </div>`;
  }
  /**
   * The compact layout's chart over the window, scaled to the most the fuse allows: the phases' power stacked in their
   * colours, or the total as a line over a faint fill.
   */
  totalChart(start, now) {
    const phases = this.config.phases;
    const max = this.maxKw;
    const period = periodOf(this.hours).ms;
    const span = now - start;
    const x2 = (at) => ((at - start) / span * 100).toFixed(2);
    const y3 = (value) => ((1 - share(value, 0, max)) * 100).toFixed(2);
    const grid = [
      ...[0.25, 0.5, 0.75].map((q) => w`<line class="grid" x1="0" x2="100" y1=${y3(max * q)} y2=${y3(max * q)} />`),
      ...[1, 2, 3].map((q) => w`<line class="grid" y1="0" y2="100" x1=${q * 25} x2=${q * 25} />`)
    ];
    const totals = this.series(this.totalPower);
    let body;
    let chart;
    let peak;
    if (this.stacked) {
      const layers = stackOf(phases.map((p3) => this.series(p3.power)));
      body = layers.map(
        (layer, k2) => runsOf(layer, period).map(
          (run) => w`<path class="stack" style="--em-phase: var(--em-phase-${k2 + 1})" d="M${run.map((p3) => `${x2(p3.start + period / 2)},${y3(p3.upper)}`).join("L")}L${[...run].reverse().map((p3) => `${x2(p3.start + period / 2)},${y3(p3.lower)}`).join("L")}Z" />`
        )
      );
      const sums = (layers[layers.length - 1] ?? []).map((p3) => ({
        start: p3.start,
        mean: p3.upper,
        min: p3.upper,
        max: p3.upper
      }));
      peak = totals.length ? peakOf(totals)?.max : peakOf(sums)?.max;
      chart = {
        periods: sums,
        max,
        lines: (p3, end) => [
          `${this.time(p3.start)}\u2013${this.time(end)}`,
          ...phases.map((phase, k2) => {
            const own = layers[k2]?.find((q) => q.start === p3.start);
            return { text: `${phase.name || `L${k2 + 1}`} ${own ? this.power(own.upper - own.lower) : "\u2013"}`, phase: k2 };
          }),
          `${this.text("common.total")} ${this.power(p3.mean)}`
        ]
      };
    } else {
      const live = this.totalPower ? reading(this.hass.states[this.totalPower], "power") : null;
      const runs = chartRuns(totals, period, start, now, live);
      const points = (run) => run.map((p3) => `${x2(p3.at)},${y3(p3.mean)}`).join(" ");
      body = runs.map(
        (run) => w`<polygon class="area" points="${x2(run[0].at)},100 ${points(run)} ${x2(run[run.length - 1].at)},100" /><polyline class="mean total" points=${points(run)} />`
      );
      peak = peakOf(totals)?.max;
      chart = {
        periods: totals,
        max,
        lines: (p3, end) => [
          `${this.text("common.total")} \xB7 ${this.time(p3.start)}\u2013${this.time(end)}`,
          this.format("common.tip_mean", { value: this.power(p3.mean) }),
          this.format("common.tip_range", { min: this.number(p3.min, 2), max: `${this.number(p3.max, 2)} kW` })
        ]
      };
    }
    const on = this.plotEvents(chart, start, span);
    const message2 = this.chartMessage(this.stacked ? phases.map((phase) => phase.power) : [this.totalPower], chart.periods);
    if (message2) return b2`<div class="look-plot plot compact-plot empty">${message2}</div>`;
    return b2`<div
            class="look-plot plot compact-plot"
            @pointermove=${on.move}
            @pointerdown=${on.move}
            @pointerleave=${on.leave}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${grid}${body}</svg>
            <span class="look-plate scale">${this.number(max, 1)} kW</span>
            <span class="tops">
                <span class="look-plate look-legend window"
                    ><span
                        >${this.format("common.window", { hours: this.number(this.hours, 0) })} ·
                        ${this.maxIcon()}${peak === void 0 ? "\u2013" : `${this.number(peak, 1)} kW`}</span
                    ></span
                >
                ${this.stacked ? b2`<span class="look-plate look-legend key-legend ${this.legendFits ? "" : "cut"}"
                              >${phases.map(
      (phase, k2) => b2`<span class="key" style="--em-phase: var(--em-phase-${k2 + 1})"
                                          >${phase.name || `L${k2 + 1}`}</span
                                      >`
    )}</span
                          >` : A}
            </span>
            ${this.axis(start, now)}
        </div>`;
  }
  /** A phase in the compact layout: its name and current on a chip whose background fills against the fuse, its maximum as notches. */
  chip(phase, index) {
    const current = phase.current ? reading(this.hass.states[phase.current], "current") : null;
    const currents = this.series(phase.current);
    const top = Math.max(peakOf(currents)?.max ?? 0, current ?? 0);
    const content = b2`<div class="clip">
                <div
                    class="fill ${current === null ? "" : level(current, this.fuse)}"
                    style="width: ${this.fillSize(current, this.fuse)}"
                ></div>
            </div>
            ${currents.length ? b2`<div class="tick ${level(top, this.fuse)}" style="left: ${this.fillSize(top, this.fuse)}"></div>` : A}
            <div class="chip-text">
                <span class="name" title=${phase.name || `L${index + 1}`}
                    ><span class="name-text">${phase.name || `L${index + 1}`}</span></span
                >
                <span class="current">${current === null ? "\u2013" : `${this.number(current, 1)} A`}${this.missingInfo([phase.current])}</span>
            </div>`;
    return b2`<div class="chip-slot" style="--em-phase: var(--em-phase-${index + 1})">
            ${this.opener(phase.current, phase.name || `L${index + 1}`, content, "chip")}
        </div>`;
  }
  /**
   * The line: the total in a disc of its level's colour, the title while it fits whole, and the phases as bars against the
   * fuse with the window's maximum as a tick. Without a total power the title takes its place, and the disc the colour of
   * the most loaded phase.
   */
  line() {
    const total = this.total();
    const title = this.shownTitle;
    const states = this.hass.states;
    const currents = this.config.phases.map((phase) => phase.current ? reading(states[phase.current], "current") : null);
    const bars = this.config.phases.map((phase, k2) => {
      const current = currents[k2] ?? null;
      const history = this.series(phase.current);
      const top = Math.max(peakOf(history)?.max ?? 0, current ?? 0);
      const lvl = current === null ? "" : level(current, this.fuse);
      return b2`<div class="lbar" title="${phase.name || `L${k2 + 1}`} ${current === null ? "\u2013" : `${this.number(current, 1)} A`}">
                <span class="lval ${lvl === "ok" ? "" : lvl}">${current === null ? "\u2013" : `${this.number(current, 1)} A`}</span>
                <span class="ltrack"
                    ><span class="clip"><span class="fill ${lvl}" style="width: ${this.fillSize(current, this.fuse)}"></span></span
                    >${history.length ? b2`<span class="tick ${level(top, this.fuse)}" style="left: ${this.fillSize(top, this.fuse)}"></span>` : A}</span
                >
            </div>`;
    });
    const main = this.hasTotal ? b2`<span class="look-line-main">${total === null ? "\u2013" : this.number(total, 2)}<small>kW</small></span>
                  <span class="line-title ${this.titleFits ? "" : "cut"}" title=${title}>${title}</span>` : b2`<span class="look-line-main line-name" title=${title}>${title}</span>`;
    const content = b2`${this.disc()} ${main} ${this.missingInfo(this.shown)} <span class="lbars">${bars}</span>`;
    return b2`<ha-card class="look-line line"
            >${this.opener(this.totalPower, this.text("common.total"), content, "line-tap")}</ha-card
        >`;
  }
  /**
   * The compact chart without a total power: each phase's current as a line in its colour against the fuse, the window's
   * highest current on its plate, and the phases' names as its legend.
   */
  currentChart(start, now) {
    const phases = this.config.phases;
    const states = this.hass.states;
    const period = periodOf(this.hours).ms;
    const span = now - start;
    const x2 = (at) => ((at - start) / span * 100).toFixed(2);
    const y3 = (value) => ((1 - share(value, 0, this.fuse)) * 100).toFixed(2);
    const grid = [
      ...[0.25, 0.5, 0.75].map((q) => w`<line class="grid" x1="0" x2="100" y1=${y3(this.fuse * q)} y2=${y3(this.fuse * q)} />`),
      ...[1, 2, 3].map((q) => w`<line class="grid" y1="0" y2="100" x1=${q * 25} x2=${q * 25} />`)
    ];
    const series = phases.map((phase) => this.series(phase.current));
    const body = phases.map((phase, k2) => {
      const live = phase.current ? reading(states[phase.current], "current") : null;
      return chartRuns(series[k2], period, start, now, live).map(
        (run) => w`<polyline class="mean" style="--em-phase: var(--em-phase-${k2 + 1})" points=${run.map((p3) => `${x2(p3.at)},${y3(p3.mean)}`).join(" ")} />`
      );
    });
    const peaks = series.map((periods) => peakOf(periods)?.max).filter((peak2) => peak2 !== void 0);
    const peak = peaks.length ? Math.max(...peaks) : void 0;
    const starts = [...new Set(series.flatMap((periods) => periods.map((p3) => p3.start)))].sort((a3, b3) => a3 - b3);
    const highest = starts.map((start2) => {
      const mean = Math.max(...series.map((periods) => periods.find((q) => q.start === start2)?.mean ?? 0));
      return { start: start2, mean, min: mean, max: mean };
    });
    const chart = {
      periods: highest,
      max: this.fuse,
      lines: (p3, end) => [
        `${this.time(p3.start)}\u2013${this.time(end)}`,
        ...phases.map((phase, k2) => {
          const own = series[k2]?.find((q) => q.start === p3.start);
          return { text: `${phase.name || `L${k2 + 1}`} ${own ? `${this.number(own.mean, 1)} A` : "\u2013"}`, phase: k2 };
        })
      ]
    };
    const on = this.plotEvents(chart, start, span);
    const message2 = this.chartMessage(
      phases.map((phase) => phase.current),
      chart.periods
    );
    if (message2) return b2`<div class="look-plot plot compact-plot empty">${message2}</div>`;
    return b2`<div
            class="look-plot plot compact-plot"
            @pointermove=${on.move}
            @pointerdown=${on.move}
            @pointerleave=${on.leave}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${grid}${body}</svg>
            <span class="look-plate scale">${this.number(this.fuse, 0)} A</span>
            <span class="tops">
                <span class="look-plate look-legend window"
                    ><span
                        >${this.format("common.window", { hours: this.number(this.hours, 0) })} ·
                        ${this.maxIcon()}${peak === void 0 ? "\u2013" : `${this.number(peak, 1)} A`}</span
                    ></span
                >
                <span class="look-plate look-legend key-legend ${this.legendFits ? "" : "cut"}"
                    >${phases.map(
      (phase, k2) => b2`<span class="key" style="--em-phase: var(--em-phase-${k2 + 1})">${phase.name || `L${k2 + 1}`}</span>`
    )}</span
                >
            </span>
            ${this.axis(start, now)}
        </div>`;
  }
  voltage(entity) {
    const missing = this.missing([entity]);
    const now = reading(this.hass.states[entity], "voltage");
    const range = rangeOf(this.series(entity), now);
    const low = this.nominal * (1 - VOLTAGE_SCALE);
    const high = this.nominal * (1 + VOLTAGE_SCALE);
    const at = (volts) => share(volts, low, high) * 100;
    const voltLevel = now === null ? "" : voltageLevel(now, this.nominal);
    const said = now === null ? this.text("common.no_reading") : this.format("common.voltage_now", { voltage: `${this.number(now, 0)} V` });
    return b2`<div class="volts">
            <div class="vlabels">
                ${missing.length ? b2`<span class="gone">${this.missingText(missing)}${idsInfo(missing)}</span>` : b2`<span class=${voltLevel === "ok" ? "" : voltLevel}>${said}</span>`}
                ${range ? b2`<span
                              >${this.format("common.voltage_range", {
      hours: this.number(this.hours, 0),
      min: this.number(range.min, 0),
      max: `${this.number(range.max, 0)} V`
    })}</span
                          >` : A}
            </div>
            <div class="vband">
                <div class="mark limit" style="left: ${at(this.nominal * (1 - VOLTAGE_TOLERANCE))}%"></div>
                <div class="mark" style="left: ${at(this.nominal)}%"></div>
                <div class="mark limit" style="left: ${at(this.nominal * (1 + VOLTAGE_TOLERANCE))}%"></div>
                ${range ? b2`<div class="range" style="left: ${at(range.min)}%; width: ${at(range.max) - at(range.min)}%"></div>` : A}
                ${now === null ? A : b2`<div class="dot" style="left: ${at(now)}%"></div>`}
            </div>
        </div>`;
  }
  /**
   * The popup over a chart: the period nearest the pointer, and a line down the chart at that period with a dot at its
   * value. Drawn by hand, not with the redraw of the card, as it follows every movement of the pointer.
   */
  tip(event, chart, start, span) {
    const card = this.renderRoot.querySelector("ha-card");
    const tip = card?.querySelector(":scope > .look-tip");
    const marker = card?.querySelector(":scope > .marker");
    const plot = event.currentTarget;
    if (!card || !tip || !marker || !chart.periods.length) return;
    const period = periodOf(this.hours).ms;
    const box = plot.getBoundingClientRect();
    const left = box.left + plot.clientLeft;
    const width = plot.clientWidth || box.width;
    const top = box.top + plot.clientTop;
    const height = plot.clientHeight || box.height;
    const at = start + (event.clientX - left) / width * span;
    let nearest = chart.periods[0];
    for (const p3 of chart.periods) if (Math.abs(p3.start + period / 2 - at) < Math.abs(nearest.start + period / 2 - at)) nearest = p3;
    const cardBox = card.getBoundingClientRect();
    const originLeft = cardBox.left + card.clientLeft;
    const originTop = cardBox.top + card.clientTop;
    const x2 = left - originLeft + (nearest.start + period / 2 - start) / span * width;
    marker.style.left = `${x2}px`;
    marker.style.top = `${top - originTop}px`;
    marker.style.height = `${height}px`;
    const dot = document.createElement("b");
    dot.style.top = `${(1 - share(nearest.mean, 0, chart.max)) * 100}%`;
    marker.replaceChildren(document.createElement("span"), dot);
    marker.hidden = false;
    tip.replaceChildren(
      ...chart.lines(nearest, nearest.start + period).map((line) => {
        const row = document.createElement("div");
        if (typeof line === "string") {
          row.textContent = line;
          return row;
        }
        const dot2 = document.createElement("span");
        dot2.className = "tip-dot";
        dot2.style.setProperty("--em-phase", `var(--em-phase-${line.phase + 1})`);
        row.append(dot2, line.text);
        return row;
      })
    );
    tip.hidden = false;
    const above = box.top - originTop - TIP_GAP - tip.offsetHeight;
    if (above >= TIP_EDGE) {
      const half = tip.offsetWidth / 2;
      tip.style.left = `${Math.min(card.clientWidth - half - TIP_EDGE, Math.max(half + TIP_EDGE, x2)) - half}px`;
      tip.style.top = `${above}px`;
      return;
    }
    const right = x2 + TIP_GAP + tip.offsetWidth <= card.clientWidth - TIP_EDGE || x2 < card.clientWidth / 2;
    tip.style.left = `${right ? x2 + TIP_GAP : x2 - TIP_GAP - tip.offsetWidth}px`;
    const middle = top - originTop + (height - tip.offsetHeight) / 2;
    tip.style.top = `${Math.min(card.clientHeight - tip.offsetHeight - TIP_EDGE, Math.max(TIP_EDGE, middle))}px`;
  }
  /**
   * A fill's size on its bar, or its maximum tick's place: its share of the bar, never shorter than the rounding, or nothing
   * at all with no reading or none drawn. The fill is always there, so a change from nothing slides like any other. The tick
   * takes the same least size, as the maximum is never below the reading now, so the tick never sits under the fill's end.
   */
  fillSize(value, max) {
    return value === null || value <= 0 ? "0px" : `max(${share(value, 0, max) * 100}%, var(--em-radius))`;
  }
  get language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  text(key) {
    return translate(this.language, key);
  }
  format(key, values) {
    return this.text(key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }
  number(value, digits) {
    const key = `${this.language} ${digits}`;
    let format = this.formats.get(key);
    if (!format) {
      format = new Intl.NumberFormat(this.language, { minimumFractionDigits: digits, maximumFractionDigits: digits });
      this.formats.set(key, format);
    }
    return format.format(value);
  }
  /** Power in watts below a kilowatt, in kilowatts from one up. */
  power(kw) {
    return kw < 1 ? `${this.number(kw * 1e3, 0)} W` : `${this.number(kw, 2)} kW`;
  }
  time(at) {
    const key = `${this.language} time`;
    let format = this.formats.get(key);
    if (!format) {
      format = new Intl.DateTimeFormat(this.language, { hour: "2-digit", minute: "2-digit" });
      this.formats.set(key, format);
    }
    return format.format(at);
  }
  static get styles() {
    return [
      lookHeader,
      lookPlot,
      lookTip,
      lookLine,
      lookMessage,
      i`
                :host {
                    display: block;
                    --em-phase-1: #f39c12;
                    --em-phase-2: #3d8bfd;
                    --em-phase-3: #a66bff;
                    --em-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    --em-plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    --em-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                    --em-radius: 4px;
                    --em-slide: 0.6s;
                    --em-ok: var(--success-color, #43a047);
                    --em-warn: var(--warning-color, #ffa600);
                    --em-alert: var(--error-color, #db4437);
                }
                ha-card {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    padding: 16px;
                    box-sizing: border-box;
                    transition: none;
                }
                ha-card.narrow {
                    padding: 12px;
                }
                small {
                    margin-left: 2px;
                    font-size: 12px;
                    line-height: 1;
                    font-weight: 400;
                    color: var(--secondary-text-color);
                }
                .tap {
                    position: relative;
                    isolation: isolate;
                    cursor: pointer;
                    border-radius: 8px;
                }
                /* The keyboard's button under a part that opens its sensor, so the part's tooltips and info button get the mouse. */
                .cover {
                    position: absolute;
                    z-index: -1;
                    inset: 0;
                    padding: 0;
                    border: 0;
                    border-radius: inherit;
                    background: none;
                    cursor: inherit;
                }
                .cover:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }
                @media (hover: hover) {
                    .tap:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                }
                /* The total at the header's right, the card's main reading. */
                .total-now {
                    flex: none;
                    margin-inline-end: -6px;
                    padding: 0 6px;
                }
                .big {
                    display: block;
                    font-size: 24px;
                    line-height: 30px;
                    font-weight: 500;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                /* The arrow spans 3 to 21 of the icon's 24 from top to bottom, so at 0.96 em it is as tall as the digits, 0.72 em,
                   and sunk by its 3 to stand on the baseline. Its bar spans 4 to 20 across, so the icon is pulled out by that air
                   to start where the text does, with no more room after it. Hidden overflow puts its baseline at its bottom
                   edge, whatever icon is inside. Home Assistant's SVG sits in a line box inside the icon, whose strut would
                   push it down without the zero line height. */
                .max-icon {
                    --mdc-icon-size: 0.96em;
                    line-height: 0;
                    display: inline-block;
                    overflow: hidden;
                    width: 0.96em;
                    height: 0.96em;
                    vertical-align: -0.12em;
                    margin-inline: -0.16em calc(2px - 0.16em);
                }

                /* A bar or meter: its track's shape cuts the fill, a fill is never shorter than the rounding, and the tick of
                   its maximum stays outside the clip. */
                .meter {
                    position: relative;
                    height: 8px;
                    border-radius: var(--em-radius);
                    background: var(--em-track);
                }
                .meter,
                .vbar,
                .chip {
                    box-shadow: inset 0 0 0 1px var(--em-border);
                }
                .clip {
                    position: absolute;
                    inset: 0;
                    overflow: hidden;
                    border-radius: var(--em-radius);
                }
                .fill {
                    position: absolute;
                    transition:
                        width var(--em-slide) ease-out,
                        height var(--em-slide) ease-out,
                        background-color var(--em-slide) ease-out;
                }
                .meter .fill,
                .chip .fill {
                    inset: 0 auto 0 0;
                }
                .fill.ok {
                    background: var(--em-ok);
                }
                .fill.warn {
                    background: var(--em-warn);
                }
                .fill.alert {
                    background: var(--em-alert);
                }
                .tick {
                    position: absolute;
                    border-radius: 1px;
                    background: var(--primary-text-color);
                    opacity: 0.75;
                    transition:
                        left var(--em-slide) ease-out,
                        bottom var(--em-slide) ease-out,
                        background-color var(--em-slide) ease-out;
                }
                /* A maximum's tick takes its level's colour from 60 %, as its number does. */
                .tick.warn {
                    background: var(--em-warn);
                    opacity: 1;
                }
                .tick.alert {
                    background: var(--em-alert);
                    opacity: 1;
                }
                .meter .tick {
                    top: -3px;
                    bottom: -3px;
                    width: 2px;
                    margin-left: -1px;
                }
                @media (prefers-reduced-motion: reduce) {
                    .fill,
                    .tick {
                        transition: none;
                    }
                }
                .labels,
                .vlabels {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                    font-size: 11px;
                    line-height: 15px;
                    color: var(--secondary-text-color);
                    font-variant-numeric: tabular-nums;
                    white-space: nowrap;
                }
                .labels {
                    margin-top: 3px;
                }
                .warn {
                    color: var(--em-warn);
                }
                .alert {
                    color: var(--em-alert);
                }

                /* A phase: its numbers at the left, ending level with its chart's bottom, its bar beside the chart, and its
                   voltage over the chart. The phases are equally tall, and what their numbers and voltages leave goes to the charts. */
                .phase {
                    flex: 1 0 0;
                    display: grid;
                    grid-template-columns: 70px 20px minmax(0, 1fr);
                    grid-template-rows: auto minmax(${CHART_LEAST}px, 1fr);
                    column-gap: 10px;
                    padding-top: 8px;
                    border-top: 1px solid var(--divider-color);
                }
                .narrow .phase {
                    grid-template-columns: 64px 18px minmax(0, 1fr);
                    column-gap: 8px;
                }
                .now {
                    grid-area: 1 / 1 / 3 / 2;
                    align-self: end;
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                    margin: -4px;
                    padding: 4px;
                }
                /* The last line ends at its baseline, so the numbers' bottom is the digits' bottom. */
                .now > :last-child {
                    text-box: trim-end text alphabetic;
                }
                /* A name's text in its own box beside its dot, so a long one is cut with an ellipsis. */
                .name-text {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .now .name {
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-weight: 500;
                    line-height: 20px;
                }
                .now .name::before {
                    content: "";
                    flex: none;
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: var(--em-phase);
                }
                .now .current {
                    margin-top: 2px;
                    /* Its first digit has 1 px of air before it at 20 px, so it is pulled out to start where the dot does. */
                    margin-inline-start: -0.05em;
                    font-size: 20px;
                    font-weight: 500;
                    line-height: 25px;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .now .sub {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .now .sub.peak {
                    margin-top: 6px;
                }
                /* The button is taller than the line, which keeps its height. */
                .gone {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    height: 15px;
                }
                .now .gone {
                    height: 16px;
                }
                .now .sub.warn {
                    color: var(--em-warn);
                }
                .now .sub.alert {
                    color: var(--em-alert);
                }
                .vbar {
                    grid-area: 2 / 2;
                    position: relative;
                    border-radius: var(--em-radius);
                    background: var(--em-track);
                }
                .vbar .fill {
                    inset: auto 0 0 0;
                }
                .vbar .tick {
                    left: -3px;
                    right: -3px;
                    height: 2px;
                    margin-bottom: -1px;
                }
                .volts {
                    grid-area: 1 / 3;
                    margin-bottom: 6px;
                }
                .vlabels {
                    margin-bottom: 4px;
                }
                .vband {
                    position: relative;
                    height: 8px;
                    border-radius: var(--em-radius);
                    background: var(--em-track);
                }
                .vband .range {
                    position: absolute;
                    inset: 0 auto;
                    border-radius: var(--em-radius);
                    background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
                }
                .vband .dot {
                    position: absolute;
                    top: -3px;
                    width: 4px;
                    height: 14px;
                    margin-left: -2px;
                    border-radius: 2px;
                    background: var(--primary-text-color);
                }
                .vband .mark {
                    position: absolute;
                    top: -2px;
                    bottom: -2px;
                    width: 1px;
                    background: color-mix(in srgb, var(--primary-text-color) 30%, transparent);
                }
                .vband .mark.limit {
                    background: var(--em-alert);
                    opacity: 0.6;
                }

                /* A chart. */
                .plot {
                    grid-area: 2 / 3;
                    min-height: ${CHART_LEAST}px;
                    cursor: crosshair;
                    touch-action: pan-y;
                }
                .plot.empty {
                    cursor: default;
                }
                .plot svg {
                    position: absolute;
                    inset: 0;
                    width: 100%;
                    height: 100%;
                    display: block;
                }
                .plot line.grid {
                    stroke: var(--em-plot-grid);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .plot path.range {
                    fill: var(--em-phase);
                    opacity: 0.22;
                }
                .plot polyline.mean {
                    fill: none;
                    stroke: var(--em-phase);
                    stroke-width: 1.6;
                    stroke-linejoin: round;
                    vector-effect: non-scaling-stroke;
                }
                .plot .scale {
                    top: 3px;
                    left: 3px;
                }
                .tops {
                    position: absolute;
                    top: 3px;
                    right: 3px;
                    display: flex;
                    gap: 6px;
                }
                .tops .look-plate {
                    position: static;
                }
                /* Out of the row but still measured, so the window moves to the corner. */
                .tops .key-legend.cut {
                    position: absolute;
                    visibility: hidden;
                }
                .key::before {
                    content: "";
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    margin-inline-end: 4px;
                    border-radius: 2px;
                    background: var(--em-phase);
                }
                .compact-plot {
                    flex: 1 1 0;
                }
                .plot path.stack {
                    fill: var(--em-phase);
                    fill-opacity: 0.55;
                    stroke: var(--em-phase);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .plot polygon.area {
                    fill: var(--primary-text-color);
                    opacity: 0.12;
                }
                .plot polyline.mean.total {
                    stroke: var(--primary-text-color);
                    stroke-opacity: 0.8;
                }
                /* The hovered period's line down the chart and the dot at its value. */
                .marker {
                    position: absolute;
                    z-index: 1;
                    width: 0;
                    pointer-events: none;
                }
                .marker[hidden] {
                    display: none;
                }
                .marker span {
                    position: absolute;
                    inset: 0 auto 0 -0.5px;
                    width: 1px;
                    background: color-mix(in srgb, var(--primary-text-color) 45%, transparent);
                }
                .marker b {
                    position: absolute;
                    left: -3.5px;
                    width: 7px;
                    height: 7px;
                    margin-top: -3.5px;
                    border-radius: 50%;
                    background: var(--primary-text-color);
                    box-shadow: 0 0 0 2px var(--card-background-color, #fff);
                }

                /* The compact layout's chips. */
                .chips {
                    flex: none;
                    display: flex;
                    gap: 6px;
                }
                .chip-slot {
                    flex: 1 1 0;
                    min-width: 0;
                }
                .chip {
                    position: relative;
                    height: 26px;
                    border-radius: var(--em-radius);
                    background: var(--em-track);
                }
                @media (hover: hover) {
                    .chip.tap:hover {
                        background: var(--em-track);
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }
                }
                /* A faint fill, so the current stays readable on it, louder as the level rises. */
                .chip .fill.ok {
                    background: color-mix(in srgb, var(--em-ok) 30%, transparent);
                }
                .chip .fill.warn {
                    background: color-mix(in srgb, var(--em-warn) 38%, transparent);
                }
                .chip .fill.alert {
                    background: color-mix(in srgb, var(--em-alert) 42%, transparent);
                }
                /* The maximum as notches at the chip's top and bottom edges, clear of the text between them. */
                .chip .tick {
                    z-index: 1;
                    top: -2px;
                    bottom: -2px;
                    width: 2px;
                    margin-left: -1px;
                    border-radius: 0;
                    background: linear-gradient(currentColor 0 6px, transparent 6px calc(100% - 6px), currentColor calc(100% - 6px));
                    color: var(--primary-text-color);
                }
                .chip .tick.warn {
                    color: var(--em-warn);
                }
                .chip .tick.alert {
                    color: var(--em-alert);
                }
                .chip-text {
                    position: absolute;
                    inset: 0;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 6px;
                    padding: 0 8px;
                    font-size: 13px;
                    line-height: 26px;
                    white-space: nowrap;
                }
                .chip-text .name {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .chip-text .name::before {
                    content: "";
                    flex: none;
                    width: 7px;
                    height: 7px;
                    border-radius: 50%;
                    background: var(--em-phase);
                }
                /* In the text's own colour, as the fill already shows the level and a coloured number on it reads poorly in a
                   light theme. */
                .chip-text .current {
                    font-weight: 500;
                    font-variant-numeric: tabular-nums;
                }

                /* The line. The whole of it opens the total power's sensor. */
                ha-card.line {
                    padding: 0;
                }
                .line-tap {
                    flex: 1 1 auto;
                    min-width: 0;
                    align-self: stretch;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 0 12px;
                    border-radius: inherit;
                }
                .line .look-line-main {
                    flex: none;
                    font-weight: 500;
                    font-variant-numeric: tabular-nums;
                }
                .line .look-line-main small {
                    font-size: 13px;
                }
                .line-title {
                    flex: 1 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    white-space: nowrap;
                    font-size: 13px;
                    color: var(--secondary-text-color);
                }
                /* Whole or not at all: hidden rather than taken out, so it keeps its width while measured. */
                .line-title.cut {
                    visibility: hidden;
                }
                .lbars {
                    flex: none;
                    margin-inline-start: auto;
                    display: flex;
                    flex-direction: column;
                    width: 132px;
                }
                .lbar {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    height: 11px;
                }
                .lval {
                    flex: none;
                    width: 40px;
                    text-align: end;
                    font-size: 11px;
                    line-height: 11px;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .ltrack {
                    position: relative;
                    flex: 1 1 auto;
                    height: 5px;
                    border-radius: 3px;
                    background: var(--em-track);
                }
                .ltrack .clip {
                    border-radius: 3px;
                }
                .ltrack .fill {
                    inset: 0 auto 0 0;
                    border-radius: 3px;
                }
                .ltrack .tick {
                    top: -2px;
                    bottom: -2px;
                    width: 2px;
                    margin-left: -1px;
                }
                .line-name {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tip-dot {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    margin-inline-end: 5px;
                    border-radius: 50%;
                    background: var(--em-phase);
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], ElectricityMeterCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], ElectricityMeterCard.prototype, "layout", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "config", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "periods", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "titleFits", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "legendFits", 2);
__decorateClass([
  r5()
], ElectricityMeterCard.prototype, "lowCharts", 2);
ElectricityMeterCard = __decorateClass([
  t3("electricity-meter-card")
], ElectricityMeterCard);
export {
  ElectricityMeterCard
};
