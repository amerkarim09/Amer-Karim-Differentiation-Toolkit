// Amer Karim Differentiation Toolkit - a polynomial read from the way a student writes it, its
// derivative and second derivative, the tangent at a point, the stationary points and their kind, and
// the average against the instantaneous rate of change (no DOM)
(function (root) {
  'use strict';

  function text(v) {
    if (typeof v !== 'string') throw new Error('اكتب كثيرة الحدود كنص');
    return v;
  }

  function parsePoly(input) {
    var s = text(input).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/×/g, '*');
    if (s === '') throw new Error('اكتب كثيرة الحدود الأول');
    if (s.indexOf('*') !== -1) throw new Error('الضرب بالنجمة مش مدعوم، اكتب الحدود جنب بعضها زي 3x^2');
    if (s.indexOf('/') !== -1) throw new Error('القسمة مش مدعومة هنا، دي أداة كثيرة الحدود');
    if (/[^0-9x^+\-.]/.test(s)) throw new Error('فيه رمز مش مفهوم في كثيرة الحدود');
    var terms = s.match(/[+-]?[^+-]+/g);
    if (!terms) throw new Error('مش قادر أقرأ كثيرة الحدود');
    var powers = {};
    var top = 0;
    terms.forEach(function (term) {
      var sign = 1;
      var t = term;
      if (t.charAt(0) === '+') t = t.slice(1);
      else if (t.charAt(0) === '-') { sign = -1; t = t.slice(1); }
      var m = /^(\d*\.?\d*)(x?)(?:\^(\d+))?$/.exec(t);
      if (!m) throw new Error('الحد "' + term + '" مش مكتوب صح');
      var digits = m[1];
      var hasX = m[2] === 'x';
      var powerText = m[3];
      if (!hasX && powerText !== undefined) throw new Error('الأس لازم يكون على x');
      var coef = digits === '' ? 1 : Number(digits);
      if (!isFinite(coef)) throw new Error('معامل الحد "' + term + '" مش رقم');
      var power = hasX ? (powerText === undefined ? 1 : Number(powerText)) : 0;
      if (!hasX && digits === '') throw new Error('الحد "' + term + '" مفيهوش رقم ولا x');
      powers[power] = (powers[power] || 0) + sign * coef;
      if (power > top) top = power;
    });
    var out = [];
    for (var i = 0; i <= top; i++) out.push(powers[i] || 0);
    return out;
  }

  function formatNumber(n) {
    var r = Math.round(n * 1e10) / 1e10;
    return String(r);
  }

  function polyToString(coeffs) {
    var parts = [];
    for (var i = coeffs.length - 1; i >= 0; i--) {
      var c = coeffs[i];
      if (c === 0) continue;
      var sign = c < 0 ? '-' : '+';
      var a = Math.abs(c);
      var coefText = a === 1 && i > 0 ? '' : formatNumber(a);
      var powerText = i === 0 ? '' : (i === 1 ? 'x' : 'x^' + i);
      parts.push({ sign: sign, body: coefText + powerText });
    }
    if (parts.length === 0) return '0';
    var s = (parts[0].sign === '-' ? '-' : '') + parts[0].body;
    for (var k = 1; k < parts.length; k++) s += ' ' + parts[k].sign + ' ' + parts[k].body;
    return s;
  }

  function derivative(coeffs) {
    var out = [];
    for (var i = 1; i < coeffs.length; i++) out.push(coeffs[i] * i);
    if (out.length === 0) out.push(0);
    return out;
  }

  function evaluate(coeffs, x) {
    var n = Number(x);
    if (!isFinite(n)) throw new Error('قيمة x لازم تكون رقم');
    var total = 0;
    for (var i = coeffs.length - 1; i >= 0; i--) total = total * n + coeffs[i];
    return total;
  }

  function tangent(coeffs, x) {
    var d = derivative(coeffs);
    var slope = evaluate(d, x);
    var y = evaluate(coeffs, x);
    var intercept = y - slope * Number(x);
    return {
      slope: slope,
      point: { x: Number(x), y: y },
      intercept: intercept,
      line: 'y = ' + formatNumber(slope) + 'x ' + (intercept < 0 ? '- ' : '+ ') + formatNumber(Math.abs(intercept))
    };
  }

  function stationaryPoints(coeffs) {
    var d = derivative(coeffs);
    if (d.length > 3) {
      throw new Error('النقاط الحرجة مدعومة لكثيرة حدود من الدرجة الثالثة أو أقل');
    }
    var roots = [];
    if (d.length === 1) {
      if (d[0] === 0) throw new Error('المشتقة صفر في كل نقطة، فالدالة ثابتة ومفيش نقاط حرجة');
    } else if (d.length === 2) {
      if (d[0] === 0) throw new Error('المشتقة مفيش فيها حد في x، فمفيش نقطة حرجة');
      roots.push(-d[0] / d[1]);
    } else {
      var a = d[2], b = d[1], c = d[0];
      var disc = b * b - 4 * a * c;
      if (disc < 0) return [];
      if (disc === 0) roots.push(-b / (2 * a));
      else {
        var sq = Math.sqrt(disc);
        roots.push((-b + sq) / (2 * a));
        roots.push((-b - sq) / (2 * a));
      }
    }
    var dd = derivative(d);
    var points = roots.map(function (x) {
      var second = evaluate(dd, x);
      var kind = second > 0 ? 'قيمة صغرى' : (second < 0 ? 'قيمة عظمى' : 'نقطة انعطاف');
      return { x: x, y: evaluate(coeffs, x), second: second, kind: kind };
    });
    points.sort(function (p, q) { return p.x - q.x; });
    return points;
  }

  function averageRate(coeffs, from, to) {
    var a = Number(from), b = Number(to);
    if (!isFinite(a) || !isFinite(b)) throw new Error('قيم x لازم تكون أرقام');
    if (a === b) throw new Error('لازم نقطتين مختلفتين لحساب متوسط معدل التغير');
    return (evaluate(coeffs, b) - evaluate(coeffs, a)) / (b - a);
  }

  var api = {
    parsePoly: parsePoly,
    polyToString: polyToString,
    derivative: derivative,
    secondDerivative: function (coeffs) { return derivative(derivative(coeffs)); },
    evaluate: evaluate,
    tangent: tangent,
    stationaryPoints: stationaryPoints,
    averageRate: averageRate
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.DifferentiationToolkit = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);