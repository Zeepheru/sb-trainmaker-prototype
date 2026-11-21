// React runtime from supplied game. See THIRD_PARTY_NOTICES.txt for original notices.
function getDefaultExportFromCjs(x2) {
  return x2 && x2.__esModule && Object.prototype.hasOwnProperty.call(x2, "default") ? x2["default"] : x2;
}
var jsxRuntime = { exports: {} };
var reactJsxRuntime_production_min = {};
var react = { exports: {} };
var react_production_min = {};
var hasRequiredReact_production_min;
function requireReact_production_min() {
  if (hasRequiredReact_production_min) return react_production_min;
  hasRequiredReact_production_min = 1;
  var l2 = Symbol.for("react.element"),
    n2 = Symbol.for("react.portal"),
    p2 = Symbol.for("react.fragment"),
    q3 = Symbol.for("react.strict_mode"),
    r2 = Symbol.for("react.profiler"),
    t3 = Symbol.for("react.provider"),
    u2 = Symbol.for("react.context"),
    v2 = Symbol.for("react.forward_ref"),
    w2 = Symbol.for("react.suspense"),
    x2 = Symbol.for("react.memo"),
    y2 = Symbol.for("react.lazy"),
    z2 = Symbol.iterator;
  function A2(a2) {
    if (null === a2 || "object" !== typeof a2) return null;
    a2 = (z2 && a2[z2]) || a2["@@iterator"];
    return "function" === typeof a2 ? a2 : null;
  }
  var B2 = {
      isMounted: function () {
        return false;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    C3 = Object.assign,
    D2 = {};
  function E2(a2, b2, e67) {
    this.props = a2;
    this.context = b2;
    this.refs = D2;
    this.updater = e67 || B2;
  }
  E2.prototype.isReactComponent = {};
  E2.prototype.setState = function (a2, b2) {
    if ("object" !== typeof a2 && "function" !== typeof a2 && null != a2)
      throw Error(
        "setState(...): takes an object of state variables to update or a function which returns an object of state variables.",
      );
    this.updater.enqueueSetState(this, a2, b2, "setState");
  };
  E2.prototype.forceUpdate = function (a2) {
    this.updater.enqueueForceUpdate(this, a2, "forceUpdate");
  };
  function F2() {}
  F2.prototype = E2.prototype;
  function G3(a2, b2, e67) {
    this.props = a2;
    this.context = b2;
    this.refs = D2;
    this.updater = e67 || B2;
  }
  var H2 = (G3.prototype = new F2());
  H2.constructor = G3;
  C3(H2, E2.prototype);
  H2.isPureReactComponent = true;
  var I2 = Array.isArray,
    J2 = Object.prototype.hasOwnProperty,
    K3 = { current: null },
    L2 = { key: true, ref: true, __self: true, __source: true };
  function M2(a2, b2, e67) {
    var d3,
      c2 = {},
      k3 = null,
      h2 = null;
    if (null != b2)
      for (d3 in (void 0 !== b2.ref && (h2 = b2.ref), void 0 !== b2.key && (k3 = "" + b2.key), b2))
        J2.call(b2, d3) && !L2.hasOwnProperty(d3) && (c2[d3] = b2[d3]);
    var g2 = arguments.length - 2;
    if (1 === g2) c2.children = e67;
    else if (1 < g2) {
      for (var f2 = Array(g2), m2 = 0; m2 < g2; m2++) f2[m2] = arguments[m2 + 2];
      c2.children = f2;
    }
    if (a2 && a2.defaultProps) for (d3 in ((g2 = a2.defaultProps), g2)) void 0 === c2[d3] && (c2[d3] = g2[d3]);
    return { $$typeof: l2, type: a2, key: k3, ref: h2, props: c2, _owner: K3.current };
  }
  function N3(a2, b2) {
    return { $$typeof: l2, type: a2.type, key: b2, ref: a2.ref, props: a2.props, _owner: a2._owner };
  }
  function O2(a2) {
    return "object" === typeof a2 && null !== a2 && a2.$$typeof === l2;
  }
  function escape2(a2) {
    var b2 = { "=": "=0", ":": "=2" };
    return (
      "$" +
      a2.replace(/[=:]/g, function (a3) {
        return b2[a3];
      })
    );
  }
  var P2 = /\/+/g;
  function Q2(a2, b2) {
    return "object" === typeof a2 && null !== a2 && null != a2.key ? escape2("" + a2.key) : b2.toString(36);
  }
  function R2(a2, b2, e67, d3, c2) {
    var k3 = typeof a2;
    if ("undefined" === k3 || "boolean" === k3) a2 = null;
    var h2 = false;
    if (null === a2) h2 = true;
    else
      switch (k3) {
        case "string":
        case "number":
          h2 = true;
          break;
        case "object":
          switch (a2.$$typeof) {
            case l2:
            case n2:
              h2 = true;
          }
      }
    if (h2)
      return (
        (h2 = a2),
        (c2 = c2(h2)),
        (a2 = "" === d3 ? "." + Q2(h2, 0) : d3),
        I2(c2)
          ? ((e67 = ""),
            null != a2 && (e67 = a2.replace(P2, "$&/") + "/"),
            R2(c2, b2, e67, "", function (a3) {
              return a3;
            }))
          : null != c2 &&
            (O2(c2) &&
              (c2 = N3(
                c2,
                e67 + (!c2.key || (h2 && h2.key === c2.key) ? "" : ("" + c2.key).replace(P2, "$&/") + "/") + a2,
              )),
            b2.push(c2)),
        1
      );
    h2 = 0;
    d3 = "" === d3 ? "." : d3 + ":";
    if (I2(a2))
      for (var g2 = 0; g2 < a2.length; g2++) {
        k3 = a2[g2];
        var f2 = d3 + Q2(k3, g2);
        h2 += R2(k3, b2, e67, f2, c2);
      }
    else if (((f2 = A2(a2)), "function" === typeof f2))
      for (a2 = f2.call(a2), g2 = 0; !(k3 = a2.next()).done; )
        ((k3 = k3.value), (f2 = d3 + Q2(k3, g2++)), (h2 += R2(k3, b2, e67, f2, c2)));
    else if ("object" === k3)
      throw (
        (b2 = String(a2)),
        Error(
          "Objects are not valid as a React child (found: " +
            ("[object Object]" === b2 ? "object with keys {" + Object.keys(a2).join(", ") + "}" : b2) +
            "). If you meant to render a collection of children, use an array instead.",
        )
      );
    return h2;
  }
  function S2(a2, b2, e67) {
    if (null == a2) return a2;
    var d3 = [],
      c2 = 0;
    R2(a2, d3, "", "", function (a3) {
      return b2.call(e67, a3, c2++);
    });
    return d3;
  }
  function T2(a2) {
    if (-1 === a2._status) {
      var b2 = a2._result;
      b2 = b2();
      b2.then(
        function (b3) {
          if (0 === a2._status || -1 === a2._status) ((a2._status = 1), (a2._result = b3));
        },
        function (b3) {
          if (0 === a2._status || -1 === a2._status) ((a2._status = 2), (a2._result = b3));
        },
      );
      -1 === a2._status && ((a2._status = 0), (a2._result = b2));
    }
    if (1 === a2._status) return a2._result.default;
    throw a2._result;
  }
  var U2 = { current: null },
    V2 = { transition: null },
    W3 = { ReactCurrentDispatcher: U2, ReactCurrentBatchConfig: V2, ReactCurrentOwner: K3 };
  function X3() {
    throw Error("act(...) is not supported in production builds of React.");
  }
  react_production_min.Children = {
    map: S2,
    forEach: function (a2, b2, e67) {
      S2(
        a2,
        function () {
          b2.apply(this, arguments);
        },
        e67,
      );
    },
    count: function (a2) {
      var b2 = 0;
      S2(a2, function () {
        b2++;
      });
      return b2;
    },
    toArray: function (a2) {
      return (
        S2(a2, function (a3) {
          return a3;
        }) || []
      );
    },
    only: function (a2) {
      if (!O2(a2)) throw Error("React.Children.only expected to receive a single React element child.");
      return a2;
    },
  };
  react_production_min.Component = E2;
  react_production_min.Fragment = p2;
  react_production_min.Profiler = r2;
  react_production_min.PureComponent = G3;
  react_production_min.StrictMode = q3;
  react_production_min.Suspense = w2;
  react_production_min.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = W3;
  react_production_min.act = X3;
  react_production_min.cloneElement = function (a2, b2, e67) {
    if (null === a2 || void 0 === a2)
      throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + a2 + ".");
    var d3 = C3({}, a2.props),
      c2 = a2.key,
      k3 = a2.ref,
      h2 = a2._owner;
    if (null != b2) {
      void 0 !== b2.ref && ((k3 = b2.ref), (h2 = K3.current));
      void 0 !== b2.key && (c2 = "" + b2.key);
      if (a2.type && a2.type.defaultProps) var g2 = a2.type.defaultProps;
      for (f2 in b2)
        J2.call(b2, f2) && !L2.hasOwnProperty(f2) && (d3[f2] = void 0 === b2[f2] && void 0 !== g2 ? g2[f2] : b2[f2]);
    }
    var f2 = arguments.length - 2;
    if (1 === f2) d3.children = e67;
    else if (1 < f2) {
      g2 = Array(f2);
      for (var m2 = 0; m2 < f2; m2++) g2[m2] = arguments[m2 + 2];
      d3.children = g2;
    }
    return { $$typeof: l2, type: a2.type, key: c2, ref: k3, props: d3, _owner: h2 };
  };
  react_production_min.createContext = function (a2) {
    a2 = {
      $$typeof: u2,
      _currentValue: a2,
      _currentValue2: a2,
      _threadCount: 0,
      Provider: null,
      Consumer: null,
      _defaultValue: null,
      _globalName: null,
    };
    a2.Provider = { $$typeof: t3, _context: a2 };
    return (a2.Consumer = a2);
  };
  react_production_min.createElement = M2;
  react_production_min.createFactory = function (a2) {
    var b2 = M2.bind(null, a2);
    b2.type = a2;
    return b2;
  };
  react_production_min.createRef = function () {
    return { current: null };
  };
  react_production_min.forwardRef = function (a2) {
    return { $$typeof: v2, render: a2 };
  };
  react_production_min.isValidElement = O2;
  react_production_min.lazy = function (a2) {
    return { $$typeof: y2, _payload: { _status: -1, _result: a2 }, _init: T2 };
  };
  react_production_min.memo = function (a2, b2) {
    return { $$typeof: x2, type: a2, compare: void 0 === b2 ? null : b2 };
  };
  react_production_min.startTransition = function (a2) {
    var b2 = V2.transition;
    V2.transition = {};
    try {
      a2();
    } finally {
      V2.transition = b2;
    }
  };
  react_production_min.unstable_act = X3;
  react_production_min.useCallback = function (a2, b2) {
    return U2.current.useCallback(a2, b2);
  };
  react_production_min.useContext = function (a2) {
    return U2.current.useContext(a2);
  };
  react_production_min.useDebugValue = function () {};
  react_production_min.useDeferredValue = function (a2) {
    return U2.current.useDeferredValue(a2);
  };
  react_production_min.useEffect = function (a2, b2) {
    return U2.current.useEffect(a2, b2);
  };
  react_production_min.useId = function () {
    return U2.current.useId();
  };
  react_production_min.useImperativeHandle = function (a2, b2, e67) {
    return U2.current.useImperativeHandle(a2, b2, e67);
  };
  react_production_min.useInsertionEffect = function (a2, b2) {
    return U2.current.useInsertionEffect(a2, b2);
  };
  react_production_min.useLayoutEffect = function (a2, b2) {
    return U2.current.useLayoutEffect(a2, b2);
  };
  react_production_min.useMemo = function (a2, b2) {
    return U2.current.useMemo(a2, b2);
  };
  react_production_min.useReducer = function (a2, b2, e67) {
    return U2.current.useReducer(a2, b2, e67);
  };
  react_production_min.useRef = function (a2) {
    return U2.current.useRef(a2);
  };
  react_production_min.useState = function (a2) {
    return U2.current.useState(a2);
  };
  react_production_min.useSyncExternalStore = function (a2, b2, e67) {
    return U2.current.useSyncExternalStore(a2, b2, e67);
  };
  react_production_min.useTransition = function () {
    return U2.current.useTransition();
  };
  react_production_min.version = "18.3.1";
  return react_production_min;
}
var hasRequiredReact;
function requireReact() {
  if (hasRequiredReact) return react.exports;
  hasRequiredReact = 1;
  {
    react.exports = requireReact_production_min();
  }
  return react.exports;
}
var hasRequiredReactJsxRuntime_production_min;
function requireReactJsxRuntime_production_min() {
  if (hasRequiredReactJsxRuntime_production_min) return reactJsxRuntime_production_min;
  hasRequiredReactJsxRuntime_production_min = 1;
  var f2 = requireReact(),
    k3 = Symbol.for("react.element"),
    l2 = Symbol.for("react.fragment"),
    m2 = Object.prototype.hasOwnProperty,
    n2 = f2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,
    p2 = { key: true, ref: true, __self: true, __source: true };
  function q3(c2, a2, g2) {
    var b2,
      d3 = {},
      e67 = null,
      h2 = null;
    void 0 !== g2 && (e67 = "" + g2);
    void 0 !== a2.key && (e67 = "" + a2.key);
    void 0 !== a2.ref && (h2 = a2.ref);
    for (b2 in a2) m2.call(a2, b2) && !p2.hasOwnProperty(b2) && (d3[b2] = a2[b2]);
    if (c2 && c2.defaultProps) for (b2 in ((a2 = c2.defaultProps), a2)) void 0 === d3[b2] && (d3[b2] = a2[b2]);
    return { $$typeof: k3, type: c2, key: e67, ref: h2, props: d3, _owner: n2.current };
  }
  reactJsxRuntime_production_min.Fragment = l2;
  reactJsxRuntime_production_min.jsx = q3;
  reactJsxRuntime_production_min.jsxs = q3;
  return reactJsxRuntime_production_min;
}
var hasRequiredJsxRuntime;
function requireJsxRuntime() {
  if (hasRequiredJsxRuntime) return jsxRuntime.exports;
  hasRequiredJsxRuntime = 1;
  {
    jsxRuntime.exports = requireReactJsxRuntime_production_min();
  }
  return jsxRuntime.exports;
}
var jsxRuntimeExports = requireJsxRuntime();
var reactExports = requireReact();
const React = /* @__PURE__ */ getDefaultExportFromCjs(reactExports);
var client$1 = {};
var reactDom = { exports: {} };
var reactDom_production_min = {};
var scheduler = { exports: {} };
var scheduler_production_min = {};
var hasRequiredScheduler_production_min;
function requireScheduler_production_min() {
  if (hasRequiredScheduler_production_min) return scheduler_production_min;
  hasRequiredScheduler_production_min = 1;
  (function (exports) {
    function f2(a2, b2) {
      var c2 = a2.length;
      a2.push(b2);
      a: for (; 0 < c2; ) {
        var d3 = (c2 - 1) >>> 1,
          e67 = a2[d3];
        if (0 < g2(e67, b2)) ((a2[d3] = b2), (a2[c2] = e67), (c2 = d3));
        else break a;
      }
    }
    function h2(a2) {
      return 0 === a2.length ? null : a2[0];
    }
    function k3(a2) {
      if (0 === a2.length) return null;
      var b2 = a2[0],
        c2 = a2.pop();
      if (c2 !== b2) {
        a2[0] = c2;
        a: for (var d3 = 0, e67 = a2.length, w2 = e67 >>> 1; d3 < w2; ) {
          var m2 = 2 * (d3 + 1) - 1,
            C3 = a2[m2],
            n2 = m2 + 1,
            x2 = a2[n2];
          if (0 > g2(C3, c2))
            n2 < e67 && 0 > g2(x2, C3)
              ? ((a2[d3] = x2), (a2[n2] = c2), (d3 = n2))
              : ((a2[d3] = C3), (a2[m2] = c2), (d3 = m2));
          else if (n2 < e67 && 0 > g2(x2, c2)) ((a2[d3] = x2), (a2[n2] = c2), (d3 = n2));
          else break a;
        }
      }
      return b2;
    }
    function g2(a2, b2) {
      var c2 = a2.sortIndex - b2.sortIndex;
      return 0 !== c2 ? c2 : a2.id - b2.id;
    }
    if ("object" === typeof performance && "function" === typeof performance.now) {
      var l2 = performance;
      exports.unstable_now = function () {
        return l2.now();
      };
    } else {
      var p2 = Date,
        q3 = p2.now();
      exports.unstable_now = function () {
        return p2.now() - q3;
      };
    }
    var r2 = [],
      t3 = [],
      u2 = 1,
      v2 = null,
      y2 = 3,
      z2 = false,
      A2 = false,
      B2 = false,
      D2 = "function" === typeof setTimeout ? setTimeout : null,
      E2 = "function" === typeof clearTimeout ? clearTimeout : null,
      F2 = "undefined" !== typeof setImmediate ? setImmediate : null;
    "undefined" !== typeof navigator &&
      void 0 !== navigator.scheduling &&
      void 0 !== navigator.scheduling.isInputPending &&
      navigator.scheduling.isInputPending.bind(navigator.scheduling);
    function G3(a2) {
      for (var b2 = h2(t3); null !== b2; ) {
        if (null === b2.callback) k3(t3);
        else if (b2.startTime <= a2) (k3(t3), (b2.sortIndex = b2.expirationTime), f2(r2, b2));
        else break;
        b2 = h2(t3);
      }
    }
    function H2(a2) {
      B2 = false;
      G3(a2);
      if (!A2)
        if (null !== h2(r2)) ((A2 = true), I2(J2));
        else {
          var b2 = h2(t3);
          null !== b2 && K3(H2, b2.startTime - a2);
        }
    }
    function J2(a2, b2) {
      A2 = false;
      B2 && ((B2 = false), E2(L2), (L2 = -1));
      z2 = true;
      var c2 = y2;
      try {
        G3(b2);
        for (v2 = h2(r2); null !== v2 && (!(v2.expirationTime > b2) || (a2 && !M2())); ) {
          var d3 = v2.callback;
          if ("function" === typeof d3) {
            v2.callback = null;
            y2 = v2.priorityLevel;
            var e67 = d3(v2.expirationTime <= b2);
            b2 = exports.unstable_now();
            "function" === typeof e67 ? (v2.callback = e67) : v2 === h2(r2) && k3(r2);
            G3(b2);
          } else k3(r2);
          v2 = h2(r2);
        }
        if (null !== v2) var w2 = true;
        else {
          var m2 = h2(t3);
          null !== m2 && K3(H2, m2.startTime - b2);
          w2 = false;
        }
        return w2;
      } finally {
        ((v2 = null), (y2 = c2), (z2 = false));
      }
    }
    var N3 = false,
      O2 = null,
      L2 = -1,
      P2 = 5,
      Q2 = -1;
    function M2() {
      return exports.unstable_now() - Q2 < P2 ? false : true;
    }
    function R2() {
      if (null !== O2) {
        var a2 = exports.unstable_now();
        Q2 = a2;
        var b2 = true;
        try {
          b2 = O2(true, a2);
        } finally {
          b2 ? S2() : ((N3 = false), (O2 = null));
        }
      } else N3 = false;
    }
    var S2;
    if ("function" === typeof F2)
      S2 = function () {
        F2(R2);
      };
    else if ("undefined" !== typeof MessageChannel) {
      var T2 = new MessageChannel(),
        U2 = T2.port2;
      T2.port1.onmessage = R2;
      S2 = function () {
        U2.postMessage(null);
      };
    } else
      S2 = function () {
        D2(R2, 0);
      };
    function I2(a2) {
      O2 = a2;
      N3 || ((N3 = true), S2());
    }
    function K3(a2, b2) {
      L2 = D2(function () {
        a2(exports.unstable_now());
      }, b2);
    }
    exports.unstable_IdlePriority = 5;
    exports.unstable_ImmediatePriority = 1;
    exports.unstable_LowPriority = 4;
    exports.unstable_NormalPriority = 3;
    exports.unstable_Profiling = null;
    exports.unstable_UserBlockingPriority = 2;
    exports.unstable_cancelCallback = function (a2) {
      a2.callback = null;
    };
    exports.unstable_continueExecution = function () {
      A2 || z2 || ((A2 = true), I2(J2));
    };
    exports.unstable_forceFrameRate = function (a2) {
      0 > a2 || 125 < a2
        ? console.error(
            "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported",
          )
        : (P2 = 0 < a2 ? Math.floor(1e3 / a2) : 5);
    };
    exports.unstable_getCurrentPriorityLevel = function () {
      return y2;
    };
    exports.unstable_getFirstCallbackNode = function () {
      return h2(r2);
    };
    exports.unstable_next = function (a2) {
      switch (y2) {
        case 1:
        case 2:
        case 3:
          var b2 = 3;
          break;
        default:
          b2 = y2;
      }
      var c2 = y2;
      y2 = b2;
      try {
        return a2();
      } finally {
        y2 = c2;
      }
    };
    exports.unstable_pauseExecution = function () {};
    exports.unstable_requestPaint = function () {};
    exports.unstable_runWithPriority = function (a2, b2) {
      switch (a2) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          a2 = 3;
      }
      var c2 = y2;
      y2 = a2;
      try {
        return b2();
      } finally {
        y2 = c2;
      }
    };
    exports.unstable_scheduleCallback = function (a2, b2, c2) {
      var d3 = exports.unstable_now();
      "object" === typeof c2 && null !== c2
        ? ((c2 = c2.delay), (c2 = "number" === typeof c2 && 0 < c2 ? d3 + c2 : d3))
        : (c2 = d3);
      switch (a2) {
        case 1:
          var e67 = -1;
          break;
        case 2:
          e67 = 250;
          break;
        case 5:
          e67 = 1073741823;
          break;
        case 4:
          e67 = 1e4;
          break;
        default:
          e67 = 5e3;
      }
      e67 = c2 + e67;
      a2 = { id: u2++, callback: b2, priorityLevel: a2, startTime: c2, expirationTime: e67, sortIndex: -1 };
      c2 > d3
        ? ((a2.sortIndex = c2),
          f2(t3, a2),
          null === h2(r2) && a2 === h2(t3) && (B2 ? (E2(L2), (L2 = -1)) : (B2 = true), K3(H2, c2 - d3)))
        : ((a2.sortIndex = e67), f2(r2, a2), A2 || z2 || ((A2 = true), I2(J2)));
      return a2;
    };
    exports.unstable_shouldYield = M2;
    exports.unstable_wrapCallback = function (a2) {
      var b2 = y2;
      return function () {
        var c2 = y2;
        y2 = b2;
        try {
          return a2.apply(this, arguments);
        } finally {
          y2 = c2;
        }
      };
    };
  })(scheduler_production_min);
  return scheduler_production_min;
}
var hasRequiredScheduler;
function requireScheduler() {
  if (hasRequiredScheduler) return scheduler.exports;
  hasRequiredScheduler = 1;
  {
    scheduler.exports = requireScheduler_production_min();
  }
  return scheduler.exports;
}
var hasRequiredReactDom_production_min;
function requireReactDom_production_min() {
  if (hasRequiredReactDom_production_min) return reactDom_production_min;
  hasRequiredReactDom_production_min = 1;
  var aa2 = requireReact(),
    ca2 = requireScheduler();
  function p2(a2) {
    for (var b2 = "https://reactjs.org/docs/error-decoder.html?invariant=" + a2, c2 = 1; c2 < arguments.length; c2++)
      b2 += "&args[]=" + encodeURIComponent(arguments[c2]);
    return (
      "Minified React error #" +
      a2 +
      "; visit " +
      b2 +
      " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    );
  }
  var da2 = /* @__PURE__ */ new Set(),
    ea2 = {};
  function fa2(a2, b2) {
    ha2(a2, b2);
    ha2(a2 + "Capture", b2);
  }
  function ha2(a2, b2) {
    ea2[a2] = b2;
    for (a2 = 0; a2 < b2.length; a2++) da2.add(b2[a2]);
  }
  var ia2 = !(
      "undefined" === typeof window ||
      "undefined" === typeof window.document ||
      "undefined" === typeof window.document.createElement
    ),
    ja2 = Object.prototype.hasOwnProperty,
    ka2 =
      /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,
    la2 = {},
    ma2 = {};
  function oa2(a2) {
    if (ja2.call(ma2, a2)) return true;
    if (ja2.call(la2, a2)) return false;
    if (ka2.test(a2)) return (ma2[a2] = true);
    la2[a2] = true;
    return false;
  }
  function pa2(a2, b2, c2, d3) {
    if (null !== c2 && 0 === c2.type) return false;
    switch (typeof b2) {
      case "function":
      case "symbol":
        return true;
      case "boolean":
        if (d3) return false;
        if (null !== c2) return !c2.acceptsBooleans;
        a2 = a2.toLowerCase().slice(0, 5);
        return "data-" !== a2 && "aria-" !== a2;
      default:
        return false;
    }
  }
  function qa2(a2, b2, c2, d3) {
    if (null === b2 || "undefined" === typeof b2 || pa2(a2, b2, c2, d3)) return true;
    if (d3) return false;
    if (null !== c2)
      switch (c2.type) {
        case 3:
          return !b2;
        case 4:
          return false === b2;
        case 5:
          return isNaN(b2);
        case 6:
          return isNaN(b2) || 1 > b2;
      }
    return false;
  }
  function v2(a2, b2, c2, d3, e67, f2, g2) {
    this.acceptsBooleans = 2 === b2 || 3 === b2 || 4 === b2;
    this.attributeName = d3;
    this.attributeNamespace = e67;
    this.mustUseProperty = c2;
    this.propertyName = a2;
    this.type = b2;
    this.sanitizeURL = f2;
    this.removeEmptyString = g2;
  }
  var z2 = {};
  "children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style"
    .split(" ")
    .forEach(function (a2) {
      z2[a2] = new v2(a2, 0, false, a2, null, false, false);
    });
  [
    ["acceptCharset", "accept-charset"],
    ["className", "class"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
  ].forEach(function (a2) {
    var b2 = a2[0];
    z2[b2] = new v2(b2, 1, false, a2[1], null, false, false);
  });
  ["contentEditable", "draggable", "spellCheck", "value"].forEach(function (a2) {
    z2[a2] = new v2(a2, 2, false, a2.toLowerCase(), null, false, false);
  });
  ["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function (a2) {
    z2[a2] = new v2(a2, 2, false, a2, null, false, false);
  });
  "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope"
    .split(" ")
    .forEach(function (a2) {
      z2[a2] = new v2(a2, 3, false, a2.toLowerCase(), null, false, false);
    });
  ["checked", "multiple", "muted", "selected"].forEach(function (a2) {
    z2[a2] = new v2(a2, 3, true, a2, null, false, false);
  });
  ["capture", "download"].forEach(function (a2) {
    z2[a2] = new v2(a2, 4, false, a2, null, false, false);
  });
  ["cols", "rows", "size", "span"].forEach(function (a2) {
    z2[a2] = new v2(a2, 6, false, a2, null, false, false);
  });
  ["rowSpan", "start"].forEach(function (a2) {
    z2[a2] = new v2(a2, 5, false, a2.toLowerCase(), null, false, false);
  });
  var ra2 = /[\-:]([a-z])/g;
  function sa2(a2) {
    return a2[1].toUpperCase();
  }
  "accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height"
    .split(" ")
    .forEach(function (a2) {
      var b2 = a2.replace(ra2, sa2);
      z2[b2] = new v2(b2, 1, false, a2, null, false, false);
    });
  "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function (a2) {
    var b2 = a2.replace(ra2, sa2);
    z2[b2] = new v2(b2, 1, false, a2, "http://www.w3.org/1999/xlink", false, false);
  });
  ["xml:base", "xml:lang", "xml:space"].forEach(function (a2) {
    var b2 = a2.replace(ra2, sa2);
    z2[b2] = new v2(b2, 1, false, a2, "http://www.w3.org/XML/1998/namespace", false, false);
  });
  ["tabIndex", "crossOrigin"].forEach(function (a2) {
    z2[a2] = new v2(a2, 1, false, a2.toLowerCase(), null, false, false);
  });
  z2.xlinkHref = new v2("xlinkHref", 1, false, "xlink:href", "http://www.w3.org/1999/xlink", true, false);
  ["src", "href", "action", "formAction"].forEach(function (a2) {
    z2[a2] = new v2(a2, 1, false, a2.toLowerCase(), null, true, true);
  });
  function ta2(a2, b2, c2, d3) {
    var e67 = z2.hasOwnProperty(b2) ? z2[b2] : null;
    if (
      null !== e67
        ? 0 !== e67.type
        : d3 || !(2 < b2.length) || ("o" !== b2[0] && "O" !== b2[0]) || ("n" !== b2[1] && "N" !== b2[1])
    )
      (qa2(b2, c2, e67, d3) && (c2 = null),
        d3 || null === e67
          ? oa2(b2) && (null === c2 ? a2.removeAttribute(b2) : a2.setAttribute(b2, "" + c2))
          : e67.mustUseProperty
            ? (a2[e67.propertyName] = null === c2 ? (3 === e67.type ? false : "") : c2)
            : ((b2 = e67.attributeName),
              (d3 = e67.attributeNamespace),
              null === c2
                ? a2.removeAttribute(b2)
                : ((e67 = e67.type),
                  (c2 = 3 === e67 || (4 === e67 && true === c2) ? "" : "" + c2),
                  d3 ? a2.setAttributeNS(d3, b2, c2) : a2.setAttribute(b2, c2))));
  }
  var ua2 = aa2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,
    va2 = Symbol.for("react.element"),
    wa2 = Symbol.for("react.portal"),
    ya2 = Symbol.for("react.fragment"),
    za2 = Symbol.for("react.strict_mode"),
    Aa2 = Symbol.for("react.profiler"),
    Ba2 = Symbol.for("react.provider"),
    Ca2 = Symbol.for("react.context"),
    Da2 = Symbol.for("react.forward_ref"),
    Ea2 = Symbol.for("react.suspense"),
    Fa2 = Symbol.for("react.suspense_list"),
    Ga2 = Symbol.for("react.memo"),
    Ha2 = Symbol.for("react.lazy");
  var Ia3 = Symbol.for("react.offscreen");
  var Ja2 = Symbol.iterator;
  function Ka2(a2) {
    if (null === a2 || "object" !== typeof a2) return null;
    a2 = (Ja2 && a2[Ja2]) || a2["@@iterator"];
    return "function" === typeof a2 ? a2 : null;
  }
  var A2 = Object.assign,
    La2;
  function Ma2(a2) {
    if (void 0 === La2)
      try {
        throw Error();
      } catch (c2) {
        var b2 = c2.stack.trim().match(/\n( *(at )?)/);
        La2 = (b2 && b2[1]) || "";
      }
    return "\n" + La2 + a2;
  }
  var Na2 = false;
  function Oa3(a2, b2) {
    if (!a2 || Na2) return "";
    Na2 = true;
    var c2 = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      if (b2)
        if (
          ((b2 = function () {
            throw Error();
          }),
          Object.defineProperty(b2.prototype, "props", {
            set: function () {
              throw Error();
            },
          }),
          "object" === typeof Reflect && Reflect.construct)
        ) {
          try {
            Reflect.construct(b2, []);
          } catch (l2) {
            var d3 = l2;
          }
          Reflect.construct(a2, [], b2);
        } else {
          try {
            b2.call();
          } catch (l2) {
            d3 = l2;
          }
          a2.call(b2.prototype);
        }
      else {
        try {
          throw Error();
        } catch (l2) {
          d3 = l2;
        }
        a2();
      }
    } catch (l2) {
      if (l2 && d3 && "string" === typeof l2.stack) {
        for (
          var e67 = l2.stack.split("\n"), f2 = d3.stack.split("\n"), g2 = e67.length - 1, h2 = f2.length - 1;
          1 <= g2 && 0 <= h2 && e67[g2] !== f2[h2];
        )
          h2--;
        for (; 1 <= g2 && 0 <= h2; g2--, h2--)
          if (e67[g2] !== f2[h2]) {
            if (1 !== g2 || 1 !== h2) {
              do
                if ((g2--, h2--, 0 > h2 || e67[g2] !== f2[h2])) {
                  var k3 = "\n" + e67[g2].replace(" at new ", " at ");
                  a2.displayName && k3.includes("<anonymous>") && (k3 = k3.replace("<anonymous>", a2.displayName));
                  return k3;
                }
              while (1 <= g2 && 0 <= h2);
            }
            break;
          }
      }
    } finally {
      ((Na2 = false), (Error.prepareStackTrace = c2));
    }
    return (a2 = a2 ? a2.displayName || a2.name : "") ? Ma2(a2) : "";
  }
  function Pa2(a2) {
    switch (a2.tag) {
      case 5:
        return Ma2(a2.type);
      case 16:
        return Ma2("Lazy");
      case 13:
        return Ma2("Suspense");
      case 19:
        return Ma2("SuspenseList");
      case 0:
      case 2:
      case 15:
        return ((a2 = Oa3(a2.type, false)), a2);
      case 11:
        return ((a2 = Oa3(a2.type.render, false)), a2);
      case 1:
        return ((a2 = Oa3(a2.type, true)), a2);
      default:
        return "";
    }
  }
  function Qa2(a2) {
    if (null == a2) return null;
    if ("function" === typeof a2) return a2.displayName || a2.name || null;
    if ("string" === typeof a2) return a2;
    switch (a2) {
      case ya2:
        return "Fragment";
      case wa2:
        return "Portal";
      case Aa2:
        return "Profiler";
      case za2:
        return "StrictMode";
      case Ea2:
        return "Suspense";
      case Fa2:
        return "SuspenseList";
    }
    if ("object" === typeof a2)
      switch (a2.$$typeof) {
        case Ca2:
          return (a2.displayName || "Context") + ".Consumer";
        case Ba2:
          return (a2._context.displayName || "Context") + ".Provider";
        case Da2:
          var b2 = a2.render;
          a2 = a2.displayName;
          a2 || ((a2 = b2.displayName || b2.name || ""), (a2 = "" !== a2 ? "ForwardRef(" + a2 + ")" : "ForwardRef"));
          return a2;
        case Ga2:
          return ((b2 = a2.displayName || null), null !== b2 ? b2 : Qa2(a2.type) || "Memo");
        case Ha2:
          b2 = a2._payload;
          a2 = a2._init;
          try {
            return Qa2(a2(b2));
          } catch (c2) {}
      }
    return null;
  }
  function Ra2(a2) {
    var b2 = a2.type;
    switch (a2.tag) {
      case 24:
        return "Cache";
      case 9:
        return (b2.displayName || "Context") + ".Consumer";
      case 10:
        return (b2._context.displayName || "Context") + ".Provider";
      case 18:
        return "DehydratedFragment";
      case 11:
        return (
          (a2 = b2.render),
          (a2 = a2.displayName || a2.name || ""),
          b2.displayName || ("" !== a2 ? "ForwardRef(" + a2 + ")" : "ForwardRef")
        );
      case 7:
        return "Fragment";
      case 5:
        return b2;
      case 4:
        return "Portal";
      case 3:
        return "Root";
      case 6:
        return "Text";
      case 16:
        return Qa2(b2);
      case 8:
        return b2 === za2 ? "StrictMode" : "Mode";
      case 22:
        return "Offscreen";
      case 12:
        return "Profiler";
      case 21:
        return "Scope";
      case 13:
        return "Suspense";
      case 19:
        return "SuspenseList";
      case 25:
        return "TracingMarker";
      case 1:
      case 0:
      case 17:
      case 2:
      case 14:
      case 15:
        if ("function" === typeof b2) return b2.displayName || b2.name || null;
        if ("string" === typeof b2) return b2;
    }
    return null;
  }
  function Sa2(a2) {
    switch (typeof a2) {
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return a2;
      case "object":
        return a2;
      default:
        return "";
    }
  }
  function Ta2(a2) {
    var b2 = a2.type;
    return (a2 = a2.nodeName) && "input" === a2.toLowerCase() && ("checkbox" === b2 || "radio" === b2);
  }
  function Ua2(a2) {
    var b2 = Ta2(a2) ? "checked" : "value",
      c2 = Object.getOwnPropertyDescriptor(a2.constructor.prototype, b2),
      d3 = "" + a2[b2];
    if (
      !a2.hasOwnProperty(b2) &&
      "undefined" !== typeof c2 &&
      "function" === typeof c2.get &&
      "function" === typeof c2.set
    ) {
      var e67 = c2.get,
        f2 = c2.set;
      Object.defineProperty(a2, b2, {
        configurable: true,
        get: function () {
          return e67.call(this);
        },
        set: function (a3) {
          d3 = "" + a3;
          f2.call(this, a3);
        },
      });
      Object.defineProperty(a2, b2, { enumerable: c2.enumerable });
      return {
        getValue: function () {
          return d3;
        },
        setValue: function (a3) {
          d3 = "" + a3;
        },
        stopTracking: function () {
          a2._valueTracker = null;
          delete a2[b2];
        },
      };
    }
  }
  function Va2(a2) {
    a2._valueTracker || (a2._valueTracker = Ua2(a2));
  }
  function Wa2(a2) {
    if (!a2) return false;
    var b2 = a2._valueTracker;
    if (!b2) return true;
    var c2 = b2.getValue();
    var d3 = "";
    a2 && (d3 = Ta2(a2) ? (a2.checked ? "true" : "false") : a2.value);
    a2 = d3;
    return a2 !== c2 ? (b2.setValue(a2), true) : false;
  }
  function Xa2(a2) {
    a2 = a2 || ("undefined" !== typeof document ? document : void 0);
    if ("undefined" === typeof a2) return null;
    try {
      return a2.activeElement || a2.body;
    } catch (b2) {
      return a2.body;
    }
  }
  function Ya2(a2, b2) {
    var c2 = b2.checked;
    return A2({}, b2, {
      defaultChecked: void 0,
      defaultValue: void 0,
      value: void 0,
      checked: null != c2 ? c2 : a2._wrapperState.initialChecked,
    });
  }
  function Za2(a2, b2) {
    var c2 = null == b2.defaultValue ? "" : b2.defaultValue,
      d3 = null != b2.checked ? b2.checked : b2.defaultChecked;
    c2 = Sa2(null != b2.value ? b2.value : c2);
    a2._wrapperState = {
      initialChecked: d3,
      initialValue: c2,
      controlled: "checkbox" === b2.type || "radio" === b2.type ? null != b2.checked : null != b2.value,
    };
  }
  function ab2(a2, b2) {
    b2 = b2.checked;
    null != b2 && ta2(a2, "checked", b2, false);
  }
  function bb2(a2, b2) {
    ab2(a2, b2);
    var c2 = Sa2(b2.value),
      d3 = b2.type;
    if (null != c2)
      if ("number" === d3) {
        if ((0 === c2 && "" === a2.value) || a2.value != c2) a2.value = "" + c2;
      } else a2.value !== "" + c2 && (a2.value = "" + c2);
    else if ("submit" === d3 || "reset" === d3) {
      a2.removeAttribute("value");
      return;
    }
    b2.hasOwnProperty("value")
      ? cb2(a2, b2.type, c2)
      : b2.hasOwnProperty("defaultValue") && cb2(a2, b2.type, Sa2(b2.defaultValue));
    null == b2.checked && null != b2.defaultChecked && (a2.defaultChecked = !!b2.defaultChecked);
  }
  function db2(a2, b2, c2) {
    if (b2.hasOwnProperty("value") || b2.hasOwnProperty("defaultValue")) {
      var d3 = b2.type;
      if (!(("submit" !== d3 && "reset" !== d3) || (void 0 !== b2.value && null !== b2.value))) return;
      b2 = "" + a2._wrapperState.initialValue;
      c2 || b2 === a2.value || (a2.value = b2);
      a2.defaultValue = b2;
    }
    c2 = a2.name;
    "" !== c2 && (a2.name = "");
    a2.defaultChecked = !!a2._wrapperState.initialChecked;
    "" !== c2 && (a2.name = c2);
  }
  function cb2(a2, b2, c2) {
    if ("number" !== b2 || Xa2(a2.ownerDocument) !== a2)
      null == c2
        ? (a2.defaultValue = "" + a2._wrapperState.initialValue)
        : a2.defaultValue !== "" + c2 && (a2.defaultValue = "" + c2);
  }
  var eb2 = Array.isArray;
  function fb2(a2, b2, c2, d3) {
    a2 = a2.options;
    if (b2) {
      b2 = {};
      for (var e67 = 0; e67 < c2.length; e67++) b2["$" + c2[e67]] = true;
      for (c2 = 0; c2 < a2.length; c2++)
        ((e67 = b2.hasOwnProperty("$" + a2[c2].value)),
          a2[c2].selected !== e67 && (a2[c2].selected = e67),
          e67 && d3 && (a2[c2].defaultSelected = true));
    } else {
      c2 = "" + Sa2(c2);
      b2 = null;
      for (e67 = 0; e67 < a2.length; e67++) {
        if (a2[e67].value === c2) {
          a2[e67].selected = true;
          d3 && (a2[e67].defaultSelected = true);
          return;
        }
        null !== b2 || a2[e67].disabled || (b2 = a2[e67]);
      }
      null !== b2 && (b2.selected = true);
    }
  }
  function gb2(a2, b2) {
    if (null != b2.dangerouslySetInnerHTML) throw Error(p2(91));
    return A2({}, b2, { value: void 0, defaultValue: void 0, children: "" + a2._wrapperState.initialValue });
  }
  function hb2(a2, b2) {
    var c2 = b2.value;
    if (null == c2) {
      c2 = b2.children;
      b2 = b2.defaultValue;
      if (null != c2) {
        if (null != b2) throw Error(p2(92));
        if (eb2(c2)) {
          if (1 < c2.length) throw Error(p2(93));
          c2 = c2[0];
        }
        b2 = c2;
      }
      null == b2 && (b2 = "");
      c2 = b2;
    }
    a2._wrapperState = { initialValue: Sa2(c2) };
  }
  function ib2(a2, b2) {
    var c2 = Sa2(b2.value),
      d3 = Sa2(b2.defaultValue);
    null != c2 &&
      ((c2 = "" + c2),
      c2 !== a2.value && (a2.value = c2),
      null == b2.defaultValue && a2.defaultValue !== c2 && (a2.defaultValue = c2));
    null != d3 && (a2.defaultValue = "" + d3);
  }
  function jb2(a2) {
    var b2 = a2.textContent;
    b2 === a2._wrapperState.initialValue && "" !== b2 && null !== b2 && (a2.value = b2);
  }
  function kb2(a2) {
    switch (a2) {
      case "svg":
        return "http://www.w3.org/2000/svg";
      case "math":
        return "http://www.w3.org/1998/Math/MathML";
      default:
        return "http://www.w3.org/1999/xhtml";
    }
  }
  function lb2(a2, b2) {
    return null == a2 || "http://www.w3.org/1999/xhtml" === a2
      ? kb2(b2)
      : "http://www.w3.org/2000/svg" === a2 && "foreignObject" === b2
        ? "http://www.w3.org/1999/xhtml"
        : a2;
  }
  var mb2,
    nb2 = (function (a2) {
      return "undefined" !== typeof MSApp && MSApp.execUnsafeLocalFunction
        ? function (b2, c2, d3, e67) {
            MSApp.execUnsafeLocalFunction(function () {
              return a2(b2, c2, d3, e67);
            });
          }
        : a2;
    })(function (a2, b2) {
      if ("http://www.w3.org/2000/svg" !== a2.namespaceURI || "innerHTML" in a2) a2.innerHTML = b2;
      else {
        mb2 = mb2 || document.createElement("div");
        mb2.innerHTML = "<svg>" + b2.valueOf().toString() + "</svg>";
        for (b2 = mb2.firstChild; a2.firstChild; ) a2.removeChild(a2.firstChild);
        for (; b2.firstChild; ) a2.appendChild(b2.firstChild);
      }
    });
  function ob2(a2, b2) {
    if (b2) {
      var c2 = a2.firstChild;
      if (c2 && c2 === a2.lastChild && 3 === c2.nodeType) {
        c2.nodeValue = b2;
        return;
      }
    }
    a2.textContent = b2;
  }
  var pb2 = {
      animationIterationCount: true,
      aspectRatio: true,
      borderImageOutset: true,
      borderImageSlice: true,
      borderImageWidth: true,
      boxFlex: true,
      boxFlexGroup: true,
      boxOrdinalGroup: true,
      columnCount: true,
      columns: true,
      flex: true,
      flexGrow: true,
      flexPositive: true,
      flexShrink: true,
      flexNegative: true,
      flexOrder: true,
      gridArea: true,
      gridRow: true,
      gridRowEnd: true,
      gridRowSpan: true,
      gridRowStart: true,
      gridColumn: true,
      gridColumnEnd: true,
      gridColumnSpan: true,
      gridColumnStart: true,
      fontWeight: true,
      lineClamp: true,
      lineHeight: true,
      opacity: true,
      order: true,
      orphans: true,
      tabSize: true,
      widows: true,
      zIndex: true,
      zoom: true,
      fillOpacity: true,
      floodOpacity: true,
      stopOpacity: true,
      strokeDasharray: true,
      strokeDashoffset: true,
      strokeMiterlimit: true,
      strokeOpacity: true,
      strokeWidth: true,
    },
    qb2 = ["Webkit", "ms", "Moz", "O"];
  Object.keys(pb2).forEach(function (a2) {
    qb2.forEach(function (b2) {
      b2 = b2 + a2.charAt(0).toUpperCase() + a2.substring(1);
      pb2[b2] = pb2[a2];
    });
  });
  function rb2(a2, b2, c2) {
    return null == b2 || "boolean" === typeof b2 || "" === b2
      ? ""
      : c2 || "number" !== typeof b2 || 0 === b2 || (pb2.hasOwnProperty(a2) && pb2[a2])
        ? ("" + b2).trim()
        : b2 + "px";
  }
  function sb2(a2, b2) {
    a2 = a2.style;
    for (var c2 in b2)
      if (b2.hasOwnProperty(c2)) {
        var d3 = 0 === c2.indexOf("--"),
          e67 = rb2(c2, b2[c2], d3);
        "float" === c2 && (c2 = "cssFloat");
        d3 ? a2.setProperty(c2, e67) : (a2[c2] = e67);
      }
  }
  var tb2 = A2(
    { menuitem: true },
    {
      area: true,
      base: true,
      br: true,
      col: true,
      embed: true,
      hr: true,
      img: true,
      input: true,
      keygen: true,
      link: true,
      meta: true,
      param: true,
      source: true,
      track: true,
      wbr: true,
    },
  );
  function ub2(a2, b2) {
    if (b2) {
      if (tb2[a2] && (null != b2.children || null != b2.dangerouslySetInnerHTML)) throw Error(p2(137, a2));
      if (null != b2.dangerouslySetInnerHTML) {
        if (null != b2.children) throw Error(p2(60));
        if ("object" !== typeof b2.dangerouslySetInnerHTML || !("__html" in b2.dangerouslySetInnerHTML))
          throw Error(p2(61));
      }
      if (null != b2.style && "object" !== typeof b2.style) throw Error(p2(62));
    }
  }
  function vb2(a2, b2) {
    if (-1 === a2.indexOf("-")) return "string" === typeof b2.is;
    switch (a2) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return false;
      default:
        return true;
    }
  }
  var wb2 = null;
  function xb2(a2) {
    a2 = a2.target || a2.srcElement || window;
    a2.correspondingUseElement && (a2 = a2.correspondingUseElement);
    return 3 === a2.nodeType ? a2.parentNode : a2;
  }
  var yb2 = null,
    zb = null,
    Ab2 = null;
  function Bb2(a2) {
    if ((a2 = Cb2(a2))) {
      if ("function" !== typeof yb2) throw Error(p2(280));
      var b2 = a2.stateNode;
      b2 && ((b2 = Db2(b2)), yb2(a2.stateNode, a2.type, b2));
    }
  }
  function Eb2(a2) {
    zb ? (Ab2 ? Ab2.push(a2) : (Ab2 = [a2])) : (zb = a2);
  }
  function Fb2() {
    if (zb) {
      var a2 = zb,
        b2 = Ab2;
      Ab2 = zb = null;
      Bb2(a2);
      if (b2) for (a2 = 0; a2 < b2.length; a2++) Bb2(b2[a2]);
    }
  }
  function Gb2(a2, b2) {
    return a2(b2);
  }
  function Hb2() {}
  var Ib2 = false;
  function Jb(a2, b2, c2) {
    if (Ib2) return a2(b2, c2);
    Ib2 = true;
    try {
      return Gb2(a2, b2, c2);
    } finally {
      if (((Ib2 = false), null !== zb || null !== Ab2)) (Hb2(), Fb2());
    }
  }
  function Kb2(a2, b2) {
    var c2 = a2.stateNode;
    if (null === c2) return null;
    var d3 = Db2(c2);
    if (null === d3) return null;
    c2 = d3[b2];
    a: switch (b2) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (d3 = !d3.disabled) ||
          ((a2 = a2.type), (d3 = !("button" === a2 || "input" === a2 || "select" === a2 || "textarea" === a2)));
        a2 = !d3;
        break a;
      default:
        a2 = false;
    }
    if (a2) return null;
    if (c2 && "function" !== typeof c2) throw Error(p2(231, b2, typeof c2));
    return c2;
  }
  var Lb2 = false;
  if (ia2)
    try {
      var Mb2 = {};
      Object.defineProperty(Mb2, "passive", {
        get: function () {
          Lb2 = true;
        },
      });
      window.addEventListener("test", Mb2, Mb2);
      window.removeEventListener("test", Mb2, Mb2);
    } catch (a2) {
      Lb2 = false;
    }
  function Nb2(a2, b2, c2, d3, e67, f2, g2, h2, k3) {
    var l2 = Array.prototype.slice.call(arguments, 3);
    try {
      b2.apply(c2, l2);
    } catch (m2) {
      this.onError(m2);
    }
  }
  var Ob2 = false,
    Pb2 = null,
    Qb2 = false,
    Rb = null,
    Sb2 = {
      onError: function (a2) {
        Ob2 = true;
        Pb2 = a2;
      },
    };
  function Tb(a2, b2, c2, d3, e67, f2, g2, h2, k3) {
    Ob2 = false;
    Pb2 = null;
    Nb2.apply(Sb2, arguments);
  }
  function Ub2(a2, b2, c2, d3, e67, f2, g2, h2, k3) {
    Tb.apply(this, arguments);
    if (Ob2) {
      if (Ob2) {
        var l2 = Pb2;
        Ob2 = false;
        Pb2 = null;
      } else throw Error(p2(198));
      Qb2 || ((Qb2 = true), (Rb = l2));
    }
  }
  function Vb2(a2) {
    var b2 = a2,
      c2 = a2;
    if (a2.alternate) for (; b2.return; ) b2 = b2.return;
    else {
      a2 = b2;
      do ((b2 = a2), 0 !== (b2.flags & 4098) && (c2 = b2.return), (a2 = b2.return));
      while (a2);
    }
    return 3 === b2.tag ? c2 : null;
  }
  function Wb2(a2) {
    if (13 === a2.tag) {
      var b2 = a2.memoizedState;
      null === b2 && ((a2 = a2.alternate), null !== a2 && (b2 = a2.memoizedState));
      if (null !== b2) return b2.dehydrated;
    }
    return null;
  }
  function Xb2(a2) {
    if (Vb2(a2) !== a2) throw Error(p2(188));
  }
  function Yb2(a2) {
    var b2 = a2.alternate;
    if (!b2) {
      b2 = Vb2(a2);
      if (null === b2) throw Error(p2(188));
      return b2 !== a2 ? null : a2;
    }
    for (var c2 = a2, d3 = b2; ; ) {
      var e67 = c2.return;
      if (null === e67) break;
      var f2 = e67.alternate;
      if (null === f2) {
        d3 = e67.return;
        if (null !== d3) {
          c2 = d3;
          continue;
        }
        break;
      }
      if (e67.child === f2.child) {
        for (f2 = e67.child; f2; ) {
          if (f2 === c2) return (Xb2(e67), a2);
          if (f2 === d3) return (Xb2(e67), b2);
          f2 = f2.sibling;
        }
        throw Error(p2(188));
      }
      if (c2.return !== d3.return) ((c2 = e67), (d3 = f2));
      else {
        for (var g2 = false, h2 = e67.child; h2; ) {
          if (h2 === c2) {
            g2 = true;
            c2 = e67;
            d3 = f2;
            break;
          }
          if (h2 === d3) {
            g2 = true;
            d3 = e67;
            c2 = f2;
            break;
          }
          h2 = h2.sibling;
        }
        if (!g2) {
          for (h2 = f2.child; h2; ) {
            if (h2 === c2) {
              g2 = true;
              c2 = f2;
              d3 = e67;
              break;
            }
            if (h2 === d3) {
              g2 = true;
              d3 = f2;
              c2 = e67;
              break;
            }
            h2 = h2.sibling;
          }
          if (!g2) throw Error(p2(189));
        }
      }
      if (c2.alternate !== d3) throw Error(p2(190));
    }
    if (3 !== c2.tag) throw Error(p2(188));
    return c2.stateNode.current === c2 ? a2 : b2;
  }
  function Zb2(a2) {
    a2 = Yb2(a2);
    return null !== a2 ? $b2(a2) : null;
  }
  function $b2(a2) {
    if (5 === a2.tag || 6 === a2.tag) return a2;
    for (a2 = a2.child; null !== a2; ) {
      var b2 = $b2(a2);
      if (null !== b2) return b2;
      a2 = a2.sibling;
    }
    return null;
  }
  var ac2 = ca2.unstable_scheduleCallback,
    bc3 = ca2.unstable_cancelCallback,
    cc2 = ca2.unstable_shouldYield,
    dc2 = ca2.unstable_requestPaint,
    B2 = ca2.unstable_now,
    ec2 = ca2.unstable_getCurrentPriorityLevel,
    fc2 = ca2.unstable_ImmediatePriority,
    gc2 = ca2.unstable_UserBlockingPriority,
    hc2 = ca2.unstable_NormalPriority,
    ic2 = ca2.unstable_LowPriority,
    jc2 = ca2.unstable_IdlePriority,
    kc2 = null,
    lc2 = null;
  function mc2(a2) {
    if (lc2 && "function" === typeof lc2.onCommitFiberRoot)
      try {
        lc2.onCommitFiberRoot(kc2, a2, void 0, 128 === (a2.current.flags & 128));
      } catch (b2) {}
  }
  var oc2 = Math.clz32 ? Math.clz32 : nc2,
    pc2 = Math.log,
    qc2 = Math.LN2;
  function nc2(a2) {
    a2 >>>= 0;
    return 0 === a2 ? 32 : (31 - ((pc2(a2) / qc2) | 0)) | 0;
  }
  var rc2 = 64,
    sc2 = 4194304;
  function tc2(a2) {
    switch (a2 & -a2) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return a2 & 4194240;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return a2 & 130023424;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 1073741824;
      default:
        return a2;
    }
  }
  function uc2(a2, b2) {
    var c2 = a2.pendingLanes;
    if (0 === c2) return 0;
    var d3 = 0,
      e67 = a2.suspendedLanes,
      f2 = a2.pingedLanes,
      g2 = c2 & 268435455;
    if (0 !== g2) {
      var h2 = g2 & ~e67;
      0 !== h2 ? (d3 = tc2(h2)) : ((f2 &= g2), 0 !== f2 && (d3 = tc2(f2)));
    } else ((g2 = c2 & ~e67), 0 !== g2 ? (d3 = tc2(g2)) : 0 !== f2 && (d3 = tc2(f2)));
    if (0 === d3) return 0;
    if (
      0 !== b2 &&
      b2 !== d3 &&
      0 === (b2 & e67) &&
      ((e67 = d3 & -d3), (f2 = b2 & -b2), e67 >= f2 || (16 === e67 && 0 !== (f2 & 4194240)))
    )
      return b2;
    0 !== (d3 & 4) && (d3 |= c2 & 16);
    b2 = a2.entangledLanes;
    if (0 !== b2)
      for (a2 = a2.entanglements, b2 &= d3; 0 < b2; )
        ((c2 = 31 - oc2(b2)), (e67 = 1 << c2), (d3 |= a2[c2]), (b2 &= ~e67));
    return d3;
  }
  function vc2(a2, b2) {
    switch (a2) {
      case 1:
      case 2:
      case 4:
        return b2 + 250;
      case 8:
      case 16:
      case 32:
      case 64:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return b2 + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
      case 67108864:
        return -1;
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function wc2(a2, b2) {
    for (var c2 = a2.suspendedLanes, d3 = a2.pingedLanes, e67 = a2.expirationTimes, f2 = a2.pendingLanes; 0 < f2; ) {
      var g2 = 31 - oc2(f2),
        h2 = 1 << g2,
        k3 = e67[g2];
      if (-1 === k3) {
        if (0 === (h2 & c2) || 0 !== (h2 & d3)) e67[g2] = vc2(h2, b2);
      } else k3 <= b2 && (a2.expiredLanes |= h2);
      f2 &= ~h2;
    }
  }
  function xc2(a2) {
    a2 = a2.pendingLanes & -1073741825;
    return 0 !== a2 ? a2 : a2 & 1073741824 ? 1073741824 : 0;
  }
  function yc2() {
    var a2 = rc2;
    rc2 <<= 1;
    0 === (rc2 & 4194240) && (rc2 = 64);
    return a2;
  }
  function zc2(a2) {
    for (var b2 = [], c2 = 0; 31 > c2; c2++) b2.push(a2);
    return b2;
  }
  function Ac2(a2, b2, c2) {
    a2.pendingLanes |= b2;
    536870912 !== b2 && ((a2.suspendedLanes = 0), (a2.pingedLanes = 0));
    a2 = a2.eventTimes;
    b2 = 31 - oc2(b2);
    a2[b2] = c2;
  }
  function Bc2(a2, b2) {
    var c2 = a2.pendingLanes & ~b2;
    a2.pendingLanes = b2;
    a2.suspendedLanes = 0;
    a2.pingedLanes = 0;
    a2.expiredLanes &= b2;
    a2.mutableReadLanes &= b2;
    a2.entangledLanes &= b2;
    b2 = a2.entanglements;
    var d3 = a2.eventTimes;
    for (a2 = a2.expirationTimes; 0 < c2; ) {
      var e67 = 31 - oc2(c2),
        f2 = 1 << e67;
      b2[e67] = 0;
      d3[e67] = -1;
      a2[e67] = -1;
      c2 &= ~f2;
    }
  }
  function Cc2(a2, b2) {
    var c2 = (a2.entangledLanes |= b2);
    for (a2 = a2.entanglements; c2; ) {
      var d3 = 31 - oc2(c2),
        e67 = 1 << d3;
      (e67 & b2) | (a2[d3] & b2) && (a2[d3] |= b2);
      c2 &= ~e67;
    }
  }
  var C3 = 0;
  function Dc2(a2) {
    a2 &= -a2;
    return 1 < a2 ? (4 < a2 ? (0 !== (a2 & 268435455) ? 16 : 536870912) : 4) : 1;
  }
  var Ec2,
    Fc2,
    Gc2,
    Hc2,
    Ic3,
    Jc2 = false,
    Kc2 = [],
    Lc2 = null,
    Mc2 = null,
    Nc2 = null,
    Oc2 = /* @__PURE__ */ new Map(),
    Pc2 = /* @__PURE__ */ new Map(),
    Qc2 = [],
    Rc2 =
      "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(
        " ",
      );
  function Sc2(a2, b2) {
    switch (a2) {
      case "focusin":
      case "focusout":
        Lc2 = null;
        break;
      case "dragenter":
      case "dragleave":
        Mc2 = null;
        break;
      case "mouseover":
      case "mouseout":
        Nc2 = null;
        break;
      case "pointerover":
      case "pointerout":
        Oc2.delete(b2.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Pc2.delete(b2.pointerId);
    }
  }
  function Tc2(a2, b2, c2, d3, e67, f2) {
    if (null === a2 || a2.nativeEvent !== f2)
      return (
        (a2 = { blockedOn: b2, domEventName: c2, eventSystemFlags: d3, nativeEvent: f2, targetContainers: [e67] }),
        null !== b2 && ((b2 = Cb2(b2)), null !== b2 && Fc2(b2)),
        a2
      );
    a2.eventSystemFlags |= d3;
    b2 = a2.targetContainers;
    null !== e67 && -1 === b2.indexOf(e67) && b2.push(e67);
    return a2;
  }
  function Uc2(a2, b2, c2, d3, e67) {
    switch (b2) {
      case "focusin":
        return ((Lc2 = Tc2(Lc2, a2, b2, c2, d3, e67)), true);
      case "dragenter":
        return ((Mc2 = Tc2(Mc2, a2, b2, c2, d3, e67)), true);
      case "mouseover":
        return ((Nc2 = Tc2(Nc2, a2, b2, c2, d3, e67)), true);
      case "pointerover":
        var f2 = e67.pointerId;
        Oc2.set(f2, Tc2(Oc2.get(f2) || null, a2, b2, c2, d3, e67));
        return true;
      case "gotpointercapture":
        return ((f2 = e67.pointerId), Pc2.set(f2, Tc2(Pc2.get(f2) || null, a2, b2, c2, d3, e67)), true);
    }
    return false;
  }
  function Vc2(a2) {
    var b2 = Wc2(a2.target);
    if (null !== b2) {
      var c2 = Vb2(b2);
      if (null !== c2) {
        if (((b2 = c2.tag), 13 === b2)) {
          if (((b2 = Wb2(c2)), null !== b2)) {
            a2.blockedOn = b2;
            Ic3(a2.priority, function () {
              Gc2(c2);
            });
            return;
          }
        } else if (3 === b2 && c2.stateNode.current.memoizedState.isDehydrated) {
          a2.blockedOn = 3 === c2.tag ? c2.stateNode.containerInfo : null;
          return;
        }
      }
    }
    a2.blockedOn = null;
  }
  function Xc2(a2) {
    if (null !== a2.blockedOn) return false;
    for (var b2 = a2.targetContainers; 0 < b2.length; ) {
      var c2 = Yc2(a2.domEventName, a2.eventSystemFlags, b2[0], a2.nativeEvent);
      if (null === c2) {
        c2 = a2.nativeEvent;
        var d3 = new c2.constructor(c2.type, c2);
        wb2 = d3;
        c2.target.dispatchEvent(d3);
        wb2 = null;
      } else return ((b2 = Cb2(c2)), null !== b2 && Fc2(b2), (a2.blockedOn = c2), false);
      b2.shift();
    }
    return true;
  }
  function Zc2(a2, b2, c2) {
    Xc2(a2) && c2.delete(b2);
  }
  function $c2() {
    Jc2 = false;
    null !== Lc2 && Xc2(Lc2) && (Lc2 = null);
    null !== Mc2 && Xc2(Mc2) && (Mc2 = null);
    null !== Nc2 && Xc2(Nc2) && (Nc2 = null);
    Oc2.forEach(Zc2);
    Pc2.forEach(Zc2);
  }
  function ad3(a2, b2) {
    a2.blockedOn === b2 &&
      ((a2.blockedOn = null), Jc2 || ((Jc2 = true), ca2.unstable_scheduleCallback(ca2.unstable_NormalPriority, $c2)));
  }
  function bd2(a2) {
    function b2(b3) {
      return ad3(b3, a2);
    }
    if (0 < Kc2.length) {
      ad3(Kc2[0], a2);
      for (var c2 = 1; c2 < Kc2.length; c2++) {
        var d3 = Kc2[c2];
        d3.blockedOn === a2 && (d3.blockedOn = null);
      }
    }
    null !== Lc2 && ad3(Lc2, a2);
    null !== Mc2 && ad3(Mc2, a2);
    null !== Nc2 && ad3(Nc2, a2);
    Oc2.forEach(b2);
    Pc2.forEach(b2);
    for (c2 = 0; c2 < Qc2.length; c2++) ((d3 = Qc2[c2]), d3.blockedOn === a2 && (d3.blockedOn = null));
    for (; 0 < Qc2.length && ((c2 = Qc2[0]), null === c2.blockedOn); ) (Vc2(c2), null === c2.blockedOn && Qc2.shift());
  }
  var cd3 = ua2.ReactCurrentBatchConfig,
    dd3 = true;
  function ed3(a2, b2, c2, d3) {
    var e67 = C3,
      f2 = cd3.transition;
    cd3.transition = null;
    try {
      ((C3 = 1), fd3(a2, b2, c2, d3));
    } finally {
      ((C3 = e67), (cd3.transition = f2));
    }
  }
  function gd2(a2, b2, c2, d3) {
    var e67 = C3,
      f2 = cd3.transition;
    cd3.transition = null;
    try {
      ((C3 = 4), fd3(a2, b2, c2, d3));
    } finally {
      ((C3 = e67), (cd3.transition = f2));
    }
  }
  function fd3(a2, b2, c2, d3) {
    if (dd3) {
      var e67 = Yc2(a2, b2, c2, d3);
      if (null === e67) (hd2(a2, b2, d3, id3, c2), Sc2(a2, d3));
      else if (Uc2(e67, a2, b2, c2, d3)) d3.stopPropagation();
      else if ((Sc2(a2, d3), b2 & 4 && -1 < Rc2.indexOf(a2))) {
        for (; null !== e67; ) {
          var f2 = Cb2(e67);
          null !== f2 && Ec2(f2);
          f2 = Yc2(a2, b2, c2, d3);
          null === f2 && hd2(a2, b2, d3, id3, c2);
          if (f2 === e67) break;
          e67 = f2;
        }
        null !== e67 && d3.stopPropagation();
      } else hd2(a2, b2, d3, null, c2);
    }
  }
  var id3 = null;
  function Yc2(a2, b2, c2, d3) {
    id3 = null;
    a2 = xb2(d3);
    a2 = Wc2(a2);
    if (null !== a2)
      if (((b2 = Vb2(a2)), null === b2)) a2 = null;
      else if (((c2 = b2.tag), 13 === c2)) {
        a2 = Wb2(b2);
        if (null !== a2) return a2;
        a2 = null;
      } else if (3 === c2) {
        if (b2.stateNode.current.memoizedState.isDehydrated) return 3 === b2.tag ? b2.stateNode.containerInfo : null;
        a2 = null;
      } else b2 !== a2 && (a2 = null);
    id3 = a2;
    return null;
  }
  function jd2(a2) {
    switch (a2) {
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 1;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "toggle":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 4;
      case "message":
        switch (ec2()) {
          case fc2:
            return 1;
          case gc2:
            return 4;
          case hc2:
          case ic2:
            return 16;
          case jc2:
            return 536870912;
          default:
            return 16;
        }
      default:
        return 16;
    }
  }
  var kd2 = null,
    ld3 = null,
    md2 = null;
  function nd3() {
    if (md2) return md2;
    var a2,
      b2 = ld3,
      c2 = b2.length,
      d3,
      e67 = "value" in kd2 ? kd2.value : kd2.textContent,
      f2 = e67.length;
    for (a2 = 0; a2 < c2 && b2[a2] === e67[a2]; a2++);
    var g2 = c2 - a2;
    for (d3 = 1; d3 <= g2 && b2[c2 - d3] === e67[f2 - d3]; d3++);
    return (md2 = e67.slice(a2, 1 < d3 ? 1 - d3 : void 0));
  }
  function od3(a2) {
    var b2 = a2.keyCode;
    "charCode" in a2 ? ((a2 = a2.charCode), 0 === a2 && 13 === b2 && (a2 = 13)) : (a2 = b2);
    10 === a2 && (a2 = 13);
    return 32 <= a2 || 13 === a2 ? a2 : 0;
  }
  function pd2() {
    return true;
  }
  function qd2() {
    return false;
  }
  function rd2(a2) {
    function b2(b3, d3, e67, f2, g2) {
      this._reactName = b3;
      this._targetInst = e67;
      this.type = d3;
      this.nativeEvent = f2;
      this.target = g2;
      this.currentTarget = null;
      for (var c2 in a2) a2.hasOwnProperty(c2) && ((b3 = a2[c2]), (this[c2] = b3 ? b3(f2) : f2[c2]));
      this.isDefaultPrevented = (null != f2.defaultPrevented ? f2.defaultPrevented : false === f2.returnValue)
        ? pd2
        : qd2;
      this.isPropagationStopped = qd2;
      return this;
    }
    A2(b2.prototype, {
      preventDefault: function () {
        this.defaultPrevented = true;
        var a3 = this.nativeEvent;
        a3 &&
          (a3.preventDefault ? a3.preventDefault() : "unknown" !== typeof a3.returnValue && (a3.returnValue = false),
          (this.isDefaultPrevented = pd2));
      },
      stopPropagation: function () {
        var a3 = this.nativeEvent;
        a3 &&
          (a3.stopPropagation ? a3.stopPropagation() : "unknown" !== typeof a3.cancelBubble && (a3.cancelBubble = true),
          (this.isPropagationStopped = pd2));
      },
      persist: function () {},
      isPersistent: pd2,
    });
    return b2;
  }
  var sd3 = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (a2) {
        return a2.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    td2 = rd2(sd3),
    ud3 = A2({}, sd3, { view: 0, detail: 0 }),
    vd2 = rd2(ud3),
    wd2,
    xd2,
    yd2,
    Ad2 = A2({}, ud3, {
      screenX: 0,
      screenY: 0,
      clientX: 0,
      clientY: 0,
      pageX: 0,
      pageY: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      getModifierState: zd2,
      button: 0,
      buttons: 0,
      relatedTarget: function (a2) {
        return void 0 === a2.relatedTarget
          ? a2.fromElement === a2.srcElement
            ? a2.toElement
            : a2.fromElement
          : a2.relatedTarget;
      },
      movementX: function (a2) {
        if ("movementX" in a2) return a2.movementX;
        a2 !== yd2 &&
          (yd2 && "mousemove" === a2.type
            ? ((wd2 = a2.screenX - yd2.screenX), (xd2 = a2.screenY - yd2.screenY))
            : (xd2 = wd2 = 0),
          (yd2 = a2));
        return wd2;
      },
      movementY: function (a2) {
        return "movementY" in a2 ? a2.movementY : xd2;
      },
    }),
    Bd2 = rd2(Ad2),
    Cd2 = A2({}, Ad2, { dataTransfer: 0 }),
    Dd2 = rd2(Cd2),
    Ed2 = A2({}, ud3, { relatedTarget: 0 }),
    Fd2 = rd2(Ed2),
    Gd2 = A2({}, sd3, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Hd2 = rd2(Gd2),
    Id2 = A2({}, sd3, {
      clipboardData: function (a2) {
        return "clipboardData" in a2 ? a2.clipboardData : window.clipboardData;
      },
    }),
    Jd2 = rd2(Id2),
    Kd2 = A2({}, sd3, { data: 0 }),
    Ld2 = rd2(Kd2),
    Md2 = {
      Esc: "Escape",
      Spacebar: " ",
      Left: "ArrowLeft",
      Up: "ArrowUp",
      Right: "ArrowRight",
      Down: "ArrowDown",
      Del: "Delete",
      Win: "OS",
      Menu: "ContextMenu",
      Apps: "ContextMenu",
      Scroll: "ScrollLock",
      MozPrintableKey: "Unidentified",
    },
    Nd2 = {
      8: "Backspace",
      9: "Tab",
      12: "Clear",
      13: "Enter",
      16: "Shift",
      17: "Control",
      18: "Alt",
      19: "Pause",
      20: "CapsLock",
      27: "Escape",
      32: " ",
      33: "PageUp",
      34: "PageDown",
      35: "End",
      36: "Home",
      37: "ArrowLeft",
      38: "ArrowUp",
      39: "ArrowRight",
      40: "ArrowDown",
      45: "Insert",
      46: "Delete",
      112: "F1",
      113: "F2",
      114: "F3",
      115: "F4",
      116: "F5",
      117: "F6",
      118: "F7",
      119: "F8",
      120: "F9",
      121: "F10",
      122: "F11",
      123: "F12",
      144: "NumLock",
      145: "ScrollLock",
      224: "Meta",
    },
    Od2 = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
  function Pd2(a2) {
    var b2 = this.nativeEvent;
    return b2.getModifierState ? b2.getModifierState(a2) : (a2 = Od2[a2]) ? !!b2[a2] : false;
  }
  function zd2() {
    return Pd2;
  }
  var Qd2 = A2({}, ud3, {
      key: function (a2) {
        if (a2.key) {
          var b2 = Md2[a2.key] || a2.key;
          if ("Unidentified" !== b2) return b2;
        }
        return "keypress" === a2.type
          ? ((a2 = od3(a2)), 13 === a2 ? "Enter" : String.fromCharCode(a2))
          : "keydown" === a2.type || "keyup" === a2.type
            ? Nd2[a2.keyCode] || "Unidentified"
            : "";
      },
      code: 0,
      location: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      repeat: 0,
      locale: 0,
      getModifierState: zd2,
      charCode: function (a2) {
        return "keypress" === a2.type ? od3(a2) : 0;
      },
      keyCode: function (a2) {
        return "keydown" === a2.type || "keyup" === a2.type ? a2.keyCode : 0;
      },
      which: function (a2) {
        return "keypress" === a2.type ? od3(a2) : "keydown" === a2.type || "keyup" === a2.type ? a2.keyCode : 0;
      },
    }),
    Rd2 = rd2(Qd2),
    Sd3 = A2({}, Ad2, {
      pointerId: 0,
      width: 0,
      height: 0,
      pressure: 0,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0,
      pointerType: 0,
      isPrimary: 0,
    }),
    Td2 = rd2(Sd3),
    Ud2 = A2({}, ud3, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: zd2,
    }),
    Vd2 = rd2(Ud2),
    Wd2 = A2({}, sd3, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Xd2 = rd2(Wd2),
    Yd2 = A2({}, Ad2, {
      deltaX: function (a2) {
        return "deltaX" in a2 ? a2.deltaX : "wheelDeltaX" in a2 ? -a2.wheelDeltaX : 0;
      },
      deltaY: function (a2) {
        return "deltaY" in a2
          ? a2.deltaY
          : "wheelDeltaY" in a2
            ? -a2.wheelDeltaY
            : "wheelDelta" in a2
              ? -a2.wheelDelta
              : 0;
      },
      deltaZ: 0,
      deltaMode: 0,
    }),
    Zd2 = rd2(Yd2),
    $d2 = [9, 13, 27, 32],
    ae2 = ia2 && "CompositionEvent" in window,
    be2 = null;
  ia2 && "documentMode" in document && (be2 = document.documentMode);
  var ce2 = ia2 && "TextEvent" in window && !be2,
    de2 = ia2 && (!ae2 || (be2 && 8 < be2 && 11 >= be2)),
    ee2 = String.fromCharCode(32),
    fe2 = false;
  function ge2(a2, b2) {
    switch (a2) {
      case "keyup":
        return -1 !== $d2.indexOf(b2.keyCode);
      case "keydown":
        return 229 !== b2.keyCode;
      case "keypress":
      case "mousedown":
      case "focusout":
        return true;
      default:
        return false;
    }
  }
  function he2(a2) {
    a2 = a2.detail;
    return "object" === typeof a2 && "data" in a2 ? a2.data : null;
  }
  var ie2 = false;
  function je2(a2, b2) {
    switch (a2) {
      case "compositionend":
        return he2(b2);
      case "keypress":
        if (32 !== b2.which) return null;
        fe2 = true;
        return ee2;
      case "textInput":
        return ((a2 = b2.data), a2 === ee2 && fe2 ? null : a2);
      default:
        return null;
    }
  }
  function ke2(a2, b2) {
    if (ie2)
      return "compositionend" === a2 || (!ae2 && ge2(a2, b2))
        ? ((a2 = nd3()), (md2 = ld3 = kd2 = null), (ie2 = false), a2)
        : null;
    switch (a2) {
      case "paste":
        return null;
      case "keypress":
        if (!(b2.ctrlKey || b2.altKey || b2.metaKey) || (b2.ctrlKey && b2.altKey)) {
          if (b2.char && 1 < b2.char.length) return b2.char;
          if (b2.which) return String.fromCharCode(b2.which);
        }
        return null;
      case "compositionend":
        return de2 && "ko" !== b2.locale ? null : b2.data;
      default:
        return null;
    }
  }
  var le2 = {
    color: true,
    date: true,
    datetime: true,
    "datetime-local": true,
    email: true,
    month: true,
    number: true,
    password: true,
    range: true,
    search: true,
    tel: true,
    text: true,
    time: true,
    url: true,
    week: true,
  };
  function me2(a2) {
    var b2 = a2 && a2.nodeName && a2.nodeName.toLowerCase();
    return "input" === b2 ? !!le2[a2.type] : "textarea" === b2 ? true : false;
  }
  function ne2(a2, b2, c2, d3) {
    Eb2(d3);
    b2 = oe2(b2, "onChange");
    0 < b2.length && ((c2 = new td2("onChange", "change", null, c2, d3)), a2.push({ event: c2, listeners: b2 }));
  }
  var pe2 = null,
    qe2 = null;
  function re2(a2) {
    se2(a2, 0);
  }
  function te2(a2) {
    var b2 = ue2(a2);
    if (Wa2(b2)) return a2;
  }
  function ve2(a2, b2) {
    if ("change" === a2) return b2;
  }
  var we2 = false;
  if (ia2) {
    var xe2;
    if (ia2) {
      var ye2 = "oninput" in document;
      if (!ye2) {
        var ze2 = document.createElement("div");
        ze2.setAttribute("oninput", "return;");
        ye2 = "function" === typeof ze2.oninput;
      }
      xe2 = ye2;
    } else xe2 = false;
    we2 = xe2 && (!document.documentMode || 9 < document.documentMode);
  }
  function Ae2() {
    pe2 && (pe2.detachEvent("onpropertychange", Be2), (qe2 = pe2 = null));
  }
  function Be2(a2) {
    if ("value" === a2.propertyName && te2(qe2)) {
      var b2 = [];
      ne2(b2, qe2, a2, xb2(a2));
      Jb(re2, b2);
    }
  }
  function Ce2(a2, b2, c2) {
    "focusin" === a2
      ? (Ae2(), (pe2 = b2), (qe2 = c2), pe2.attachEvent("onpropertychange", Be2))
      : "focusout" === a2 && Ae2();
  }
  function De2(a2) {
    if ("selectionchange" === a2 || "keyup" === a2 || "keydown" === a2) return te2(qe2);
  }
  function Ee2(a2, b2) {
    if ("click" === a2) return te2(b2);
  }
  function Fe2(a2, b2) {
    if ("input" === a2 || "change" === a2) return te2(b2);
  }
  function Ge2(a2, b2) {
    return (a2 === b2 && (0 !== a2 || 1 / a2 === 1 / b2)) || (a2 !== a2 && b2 !== b2);
  }
  var He2 = "function" === typeof Object.is ? Object.is : Ge2;
  function Ie2(a2, b2) {
    if (He2(a2, b2)) return true;
    if ("object" !== typeof a2 || null === a2 || "object" !== typeof b2 || null === b2) return false;
    var c2 = Object.keys(a2),
      d3 = Object.keys(b2);
    if (c2.length !== d3.length) return false;
    for (d3 = 0; d3 < c2.length; d3++) {
      var e67 = c2[d3];
      if (!ja2.call(b2, e67) || !He2(a2[e67], b2[e67])) return false;
    }
    return true;
  }
  function Je2(a2) {
    for (; a2 && a2.firstChild; ) a2 = a2.firstChild;
    return a2;
  }
  function Ke2(a2, b2) {
    var c2 = Je2(a2);
    a2 = 0;
    for (var d3; c2; ) {
      if (3 === c2.nodeType) {
        d3 = a2 + c2.textContent.length;
        if (a2 <= b2 && d3 >= b2) return { node: c2, offset: b2 - a2 };
        a2 = d3;
      }
      a: {
        for (; c2; ) {
          if (c2.nextSibling) {
            c2 = c2.nextSibling;
            break a;
          }
          c2 = c2.parentNode;
        }
        c2 = void 0;
      }
      c2 = Je2(c2);
    }
  }
  function Le2(a2, b2) {
    return a2 && b2
      ? a2 === b2
        ? true
        : a2 && 3 === a2.nodeType
          ? false
          : b2 && 3 === b2.nodeType
            ? Le2(a2, b2.parentNode)
            : "contains" in a2
              ? a2.contains(b2)
              : a2.compareDocumentPosition
                ? !!(a2.compareDocumentPosition(b2) & 16)
                : false
      : false;
  }
  function Me2() {
    for (var a2 = window, b2 = Xa2(); b2 instanceof a2.HTMLIFrameElement; ) {
      try {
        var c2 = "string" === typeof b2.contentWindow.location.href;
      } catch (d3) {
        c2 = false;
      }
      if (c2) a2 = b2.contentWindow;
      else break;
      b2 = Xa2(a2.document);
    }
    return b2;
  }
  function Ne2(a2) {
    var b2 = a2 && a2.nodeName && a2.nodeName.toLowerCase();
    return (
      b2 &&
      (("input" === b2 &&
        ("text" === a2.type ||
          "search" === a2.type ||
          "tel" === a2.type ||
          "url" === a2.type ||
          "password" === a2.type)) ||
        "textarea" === b2 ||
        "true" === a2.contentEditable)
    );
  }
  function Oe2(a2) {
    var b2 = Me2(),
      c2 = a2.focusedElem,
      d3 = a2.selectionRange;
    if (b2 !== c2 && c2 && c2.ownerDocument && Le2(c2.ownerDocument.documentElement, c2)) {
      if (null !== d3 && Ne2(c2)) {
        if (((b2 = d3.start), (a2 = d3.end), void 0 === a2 && (a2 = b2), "selectionStart" in c2))
          ((c2.selectionStart = b2), (c2.selectionEnd = Math.min(a2, c2.value.length)));
        else if (((a2 = ((b2 = c2.ownerDocument || document) && b2.defaultView) || window), a2.getSelection)) {
          a2 = a2.getSelection();
          var e67 = c2.textContent.length,
            f2 = Math.min(d3.start, e67);
          d3 = void 0 === d3.end ? f2 : Math.min(d3.end, e67);
          !a2.extend && f2 > d3 && ((e67 = d3), (d3 = f2), (f2 = e67));
          e67 = Ke2(c2, f2);
          var g2 = Ke2(c2, d3);
          e67 &&
            g2 &&
            (1 !== a2.rangeCount ||
              a2.anchorNode !== e67.node ||
              a2.anchorOffset !== e67.offset ||
              a2.focusNode !== g2.node ||
              a2.focusOffset !== g2.offset) &&
            ((b2 = b2.createRange()),
            b2.setStart(e67.node, e67.offset),
            a2.removeAllRanges(),
            f2 > d3
              ? (a2.addRange(b2), a2.extend(g2.node, g2.offset))
              : (b2.setEnd(g2.node, g2.offset), a2.addRange(b2)));
        }
      }
      b2 = [];
      for (a2 = c2; (a2 = a2.parentNode); )
        1 === a2.nodeType && b2.push({ element: a2, left: a2.scrollLeft, top: a2.scrollTop });
      "function" === typeof c2.focus && c2.focus();
      for (c2 = 0; c2 < b2.length; c2++)
        ((a2 = b2[c2]), (a2.element.scrollLeft = a2.left), (a2.element.scrollTop = a2.top));
    }
  }
  var Pe2 = ia2 && "documentMode" in document && 11 >= document.documentMode,
    Qe2 = null,
    Re2 = null,
    Se2 = null,
    Te2 = false;
  function Ue2(a2, b2, c2) {
    var d3 = c2.window === c2 ? c2.document : 9 === c2.nodeType ? c2 : c2.ownerDocument;
    Te2 ||
      null == Qe2 ||
      Qe2 !== Xa2(d3) ||
      ((d3 = Qe2),
      "selectionStart" in d3 && Ne2(d3)
        ? (d3 = { start: d3.selectionStart, end: d3.selectionEnd })
        : ((d3 = ((d3.ownerDocument && d3.ownerDocument.defaultView) || window).getSelection()),
          (d3 = {
            anchorNode: d3.anchorNode,
            anchorOffset: d3.anchorOffset,
            focusNode: d3.focusNode,
            focusOffset: d3.focusOffset,
          })),
      (Se2 && Ie2(Se2, d3)) ||
        ((Se2 = d3),
        (d3 = oe2(Re2, "onSelect")),
        0 < d3.length &&
          ((b2 = new td2("onSelect", "select", null, b2, c2)),
          a2.push({ event: b2, listeners: d3 }),
          (b2.target = Qe2))));
  }
  function Ve2(a2, b2) {
    var c2 = {};
    c2[a2.toLowerCase()] = b2.toLowerCase();
    c2["Webkit" + a2] = "webkit" + b2;
    c2["Moz" + a2] = "moz" + b2;
    return c2;
  }
  var We2 = {
      animationend: Ve2("Animation", "AnimationEnd"),
      animationiteration: Ve2("Animation", "AnimationIteration"),
      animationstart: Ve2("Animation", "AnimationStart"),
      transitionend: Ve2("Transition", "TransitionEnd"),
    },
    Xe2 = {},
    Ye2 = {};
  ia2 &&
    ((Ye2 = document.createElement("div").style),
    "AnimationEvent" in window ||
      (delete We2.animationend.animation, delete We2.animationiteration.animation, delete We2.animationstart.animation),
    "TransitionEvent" in window || delete We2.transitionend.transition);
  function Ze(a2) {
    if (Xe2[a2]) return Xe2[a2];
    if (!We2[a2]) return a2;
    var b2 = We2[a2],
      c2;
    for (c2 in b2) if (b2.hasOwnProperty(c2) && c2 in Ye2) return (Xe2[a2] = b2[c2]);
    return a2;
  }
  var $e2 = Ze("animationend"),
    af2 = Ze("animationiteration"),
    bf3 = Ze("animationstart"),
    cf2 = Ze("transitionend"),
    df2 = /* @__PURE__ */ new Map(),
    ef3 =
      "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
        " ",
      );
  function ff2(a2, b2) {
    df2.set(a2, b2);
    fa2(b2, [a2]);
  }
  for (var gf2 = 0; gf2 < ef3.length; gf2++) {
    var hf3 = ef3[gf2],
      jf2 = hf3.toLowerCase(),
      kf3 = hf3[0].toUpperCase() + hf3.slice(1);
    ff2(jf2, "on" + kf3);
  }
  ff2($e2, "onAnimationEnd");
  ff2(af2, "onAnimationIteration");
  ff2(bf3, "onAnimationStart");
  ff2("dblclick", "onDoubleClick");
  ff2("focusin", "onFocus");
  ff2("focusout", "onBlur");
  ff2(cf2, "onTransitionEnd");
  ha2("onMouseEnter", ["mouseout", "mouseover"]);
  ha2("onMouseLeave", ["mouseout", "mouseover"]);
  ha2("onPointerEnter", ["pointerout", "pointerover"]);
  ha2("onPointerLeave", ["pointerout", "pointerover"]);
  fa2("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
  fa2("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
  fa2("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
  fa2("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
  fa2("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
  fa2("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
  var lf2 =
      "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " ",
      ),
    mf2 = new Set("cancel close invalid load scroll toggle".split(" ").concat(lf2));
  function nf2(a2, b2, c2) {
    var d3 = a2.type || "unknown-event";
    a2.currentTarget = c2;
    Ub2(d3, b2, void 0, a2);
    a2.currentTarget = null;
  }
  function se2(a2, b2) {
    b2 = 0 !== (b2 & 4);
    for (var c2 = 0; c2 < a2.length; c2++) {
      var d3 = a2[c2],
        e67 = d3.event;
      d3 = d3.listeners;
      a: {
        var f2 = void 0;
        if (b2)
          for (var g2 = d3.length - 1; 0 <= g2; g2--) {
            var h2 = d3[g2],
              k3 = h2.instance,
              l2 = h2.currentTarget;
            h2 = h2.listener;
            if (k3 !== f2 && e67.isPropagationStopped()) break a;
            nf2(e67, h2, l2);
            f2 = k3;
          }
        else
          for (g2 = 0; g2 < d3.length; g2++) {
            h2 = d3[g2];
            k3 = h2.instance;
            l2 = h2.currentTarget;
            h2 = h2.listener;
            if (k3 !== f2 && e67.isPropagationStopped()) break a;
            nf2(e67, h2, l2);
            f2 = k3;
          }
      }
    }
    if (Qb2) throw ((a2 = Rb), (Qb2 = false), (Rb = null), a2);
  }
  function D2(a2, b2) {
    var c2 = b2[of2];
    void 0 === c2 && (c2 = b2[of2] = /* @__PURE__ */ new Set());
    var d3 = a2 + "__bubble";
    c2.has(d3) || (pf2(b2, a2, 2, false), c2.add(d3));
  }
  function qf2(a2, b2, c2) {
    var d3 = 0;
    b2 && (d3 |= 4);
    pf2(c2, a2, d3, b2);
  }
  var rf2 = "_reactListening" + Math.random().toString(36).slice(2);
  function sf2(a2) {
    if (!a2[rf2]) {
      a2[rf2] = true;
      da2.forEach(function (b3) {
        "selectionchange" !== b3 && (mf2.has(b3) || qf2(b3, false, a2), qf2(b3, true, a2));
      });
      var b2 = 9 === a2.nodeType ? a2 : a2.ownerDocument;
      null === b2 || b2[rf2] || ((b2[rf2] = true), qf2("selectionchange", false, b2));
    }
  }
  function pf2(a2, b2, c2, d3) {
    switch (jd2(b2)) {
      case 1:
        var e67 = ed3;
        break;
      case 4:
        e67 = gd2;
        break;
      default:
        e67 = fd3;
    }
    c2 = e67.bind(null, b2, c2, a2);
    e67 = void 0;
    !Lb2 || ("touchstart" !== b2 && "touchmove" !== b2 && "wheel" !== b2) || (e67 = true);
    d3
      ? void 0 !== e67
        ? a2.addEventListener(b2, c2, { capture: true, passive: e67 })
        : a2.addEventListener(b2, c2, true)
      : void 0 !== e67
        ? a2.addEventListener(b2, c2, { passive: e67 })
        : a2.addEventListener(b2, c2, false);
  }
  function hd2(a2, b2, c2, d3, e67) {
    var f2 = d3;
    if (0 === (b2 & 1) && 0 === (b2 & 2) && null !== d3)
      a: for (;;) {
        if (null === d3) return;
        var g2 = d3.tag;
        if (3 === g2 || 4 === g2) {
          var h2 = d3.stateNode.containerInfo;
          if (h2 === e67 || (8 === h2.nodeType && h2.parentNode === e67)) break;
          if (4 === g2)
            for (g2 = d3.return; null !== g2; ) {
              var k3 = g2.tag;
              if (3 === k3 || 4 === k3) {
                if (((k3 = g2.stateNode.containerInfo), k3 === e67 || (8 === k3.nodeType && k3.parentNode === e67)))
                  return;
              }
              g2 = g2.return;
            }
          for (; null !== h2; ) {
            g2 = Wc2(h2);
            if (null === g2) return;
            k3 = g2.tag;
            if (5 === k3 || 6 === k3) {
              d3 = f2 = g2;
              continue a;
            }
            h2 = h2.parentNode;
          }
        }
        d3 = d3.return;
      }
    Jb(function () {
      var d4 = f2,
        e68 = xb2(c2),
        g3 = [];
      a: {
        var h3 = df2.get(a2);
        if (void 0 !== h3) {
          var k4 = td2,
            n2 = a2;
          switch (a2) {
            case "keypress":
              if (0 === od3(c2)) break a;
            case "keydown":
            case "keyup":
              k4 = Rd2;
              break;
            case "focusin":
              n2 = "focus";
              k4 = Fd2;
              break;
            case "focusout":
              n2 = "blur";
              k4 = Fd2;
              break;
            case "beforeblur":
            case "afterblur":
              k4 = Fd2;
              break;
            case "click":
              if (2 === c2.button) break a;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              k4 = Bd2;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              k4 = Dd2;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              k4 = Vd2;
              break;
            case $e2:
            case af2:
            case bf3:
              k4 = Hd2;
              break;
            case cf2:
              k4 = Xd2;
              break;
            case "scroll":
              k4 = vd2;
              break;
            case "wheel":
              k4 = Zd2;
              break;
            case "copy":
            case "cut":
            case "paste":
              k4 = Jd2;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              k4 = Td2;
          }
          var t3 = 0 !== (b2 & 4),
            J2 = !t3 && "scroll" === a2,
            x2 = t3 ? (null !== h3 ? h3 + "Capture" : null) : h3;
          t3 = [];
          for (var w2 = d4, u2; null !== w2; ) {
            u2 = w2;
            var F2 = u2.stateNode;
            5 === u2.tag &&
              null !== F2 &&
              ((u2 = F2), null !== x2 && ((F2 = Kb2(w2, x2)), null != F2 && t3.push(tf3(w2, F2, u2))));
            if (J2) break;
            w2 = w2.return;
          }
          0 < t3.length && ((h3 = new k4(h3, n2, null, c2, e68)), g3.push({ event: h3, listeners: t3 }));
        }
      }
      if (0 === (b2 & 7)) {
        a: {
          h3 = "mouseover" === a2 || "pointerover" === a2;
          k4 = "mouseout" === a2 || "pointerout" === a2;
          if (h3 && c2 !== wb2 && (n2 = c2.relatedTarget || c2.fromElement) && (Wc2(n2) || n2[uf2])) break a;
          if (k4 || h3) {
            h3 = e68.window === e68 ? e68 : (h3 = e68.ownerDocument) ? h3.defaultView || h3.parentWindow : window;
            if (k4) {
              if (
                ((n2 = c2.relatedTarget || c2.toElement),
                (k4 = d4),
                (n2 = n2 ? Wc2(n2) : null),
                null !== n2 && ((J2 = Vb2(n2)), n2 !== J2 || (5 !== n2.tag && 6 !== n2.tag)))
              )
                n2 = null;
            } else ((k4 = null), (n2 = d4));
            if (k4 !== n2) {
              t3 = Bd2;
              F2 = "onMouseLeave";
              x2 = "onMouseEnter";
              w2 = "mouse";
              if ("pointerout" === a2 || "pointerover" === a2)
                ((t3 = Td2), (F2 = "onPointerLeave"), (x2 = "onPointerEnter"), (w2 = "pointer"));
              J2 = null == k4 ? h3 : ue2(k4);
              u2 = null == n2 ? h3 : ue2(n2);
              h3 = new t3(F2, w2 + "leave", k4, c2, e68);
              h3.target = J2;
              h3.relatedTarget = u2;
              F2 = null;
              Wc2(e68) === d4 &&
                ((t3 = new t3(x2, w2 + "enter", n2, c2, e68)), (t3.target = u2), (t3.relatedTarget = J2), (F2 = t3));
              J2 = F2;
              if (k4 && n2)
                b: {
                  t3 = k4;
                  x2 = n2;
                  w2 = 0;
                  for (u2 = t3; u2; u2 = vf2(u2)) w2++;
                  u2 = 0;
                  for (F2 = x2; F2; F2 = vf2(F2)) u2++;
                  for (; 0 < w2 - u2; ) ((t3 = vf2(t3)), w2--);
                  for (; 0 < u2 - w2; ) ((x2 = vf2(x2)), u2--);
                  for (; w2--; ) {
                    if (t3 === x2 || (null !== x2 && t3 === x2.alternate)) break b;
                    t3 = vf2(t3);
                    x2 = vf2(x2);
                  }
                  t3 = null;
                }
              else t3 = null;
              null !== k4 && wf2(g3, h3, k4, t3, false);
              null !== n2 && null !== J2 && wf2(g3, J2, n2, t3, true);
            }
          }
        }
        a: {
          h3 = d4 ? ue2(d4) : window;
          k4 = h3.nodeName && h3.nodeName.toLowerCase();
          if ("select" === k4 || ("input" === k4 && "file" === h3.type)) var na2 = ve2;
          else if (me2(h3))
            if (we2) na2 = Fe2;
            else {
              na2 = De2;
              var xa2 = Ce2;
            }
          else
            (k4 = h3.nodeName) &&
              "input" === k4.toLowerCase() &&
              ("checkbox" === h3.type || "radio" === h3.type) &&
              (na2 = Ee2);
          if (na2 && (na2 = na2(a2, d4))) {
            ne2(g3, na2, c2, e68);
            break a;
          }
          xa2 && xa2(a2, h3, d4);
          "focusout" === a2 &&
            (xa2 = h3._wrapperState) &&
            xa2.controlled &&
            "number" === h3.type &&
            cb2(h3, "number", h3.value);
        }
        xa2 = d4 ? ue2(d4) : window;
        switch (a2) {
          case "focusin":
            if (me2(xa2) || "true" === xa2.contentEditable) ((Qe2 = xa2), (Re2 = d4), (Se2 = null));
            break;
          case "focusout":
            Se2 = Re2 = Qe2 = null;
            break;
          case "mousedown":
            Te2 = true;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Te2 = false;
            Ue2(g3, c2, e68);
            break;
          case "selectionchange":
            if (Pe2) break;
          case "keydown":
          case "keyup":
            Ue2(g3, c2, e68);
        }
        var $a2;
        if (ae2)
          b: {
            switch (a2) {
              case "compositionstart":
                var ba2 = "onCompositionStart";
                break b;
              case "compositionend":
                ba2 = "onCompositionEnd";
                break b;
              case "compositionupdate":
                ba2 = "onCompositionUpdate";
                break b;
            }
            ba2 = void 0;
          }
        else
          ie2
            ? ge2(a2, c2) && (ba2 = "onCompositionEnd")
            : "keydown" === a2 && 229 === c2.keyCode && (ba2 = "onCompositionStart");
        ba2 &&
          (de2 &&
            "ko" !== c2.locale &&
            (ie2 || "onCompositionStart" !== ba2
              ? "onCompositionEnd" === ba2 && ie2 && ($a2 = nd3())
              : ((kd2 = e68), (ld3 = "value" in kd2 ? kd2.value : kd2.textContent), (ie2 = true))),
          (xa2 = oe2(d4, ba2)),
          0 < xa2.length &&
            ((ba2 = new Ld2(ba2, a2, null, c2, e68)),
            g3.push({ event: ba2, listeners: xa2 }),
            $a2 ? (ba2.data = $a2) : (($a2 = he2(c2)), null !== $a2 && (ba2.data = $a2))));
        if (($a2 = ce2 ? je2(a2, c2) : ke2(a2, c2)))
          ((d4 = oe2(d4, "onBeforeInput")),
            0 < d4.length &&
              ((e68 = new Ld2("onBeforeInput", "beforeinput", null, c2, e68)),
              g3.push({ event: e68, listeners: d4 }),
              (e68.data = $a2)));
      }
      se2(g3, b2);
    });
  }
  function tf3(a2, b2, c2) {
    return { instance: a2, listener: b2, currentTarget: c2 };
  }
  function oe2(a2, b2) {
    for (var c2 = b2 + "Capture", d3 = []; null !== a2; ) {
      var e67 = a2,
        f2 = e67.stateNode;
      5 === e67.tag &&
        null !== f2 &&
        ((e67 = f2),
        (f2 = Kb2(a2, c2)),
        null != f2 && d3.unshift(tf3(a2, f2, e67)),
        (f2 = Kb2(a2, b2)),
        null != f2 && d3.push(tf3(a2, f2, e67)));
      a2 = a2.return;
    }
    return d3;
  }
  function vf2(a2) {
    if (null === a2) return null;
    do a2 = a2.return;
    while (a2 && 5 !== a2.tag);
    return a2 ? a2 : null;
  }
  function wf2(a2, b2, c2, d3, e67) {
    for (var f2 = b2._reactName, g2 = []; null !== c2 && c2 !== d3; ) {
      var h2 = c2,
        k3 = h2.alternate,
        l2 = h2.stateNode;
      if (null !== k3 && k3 === d3) break;
      5 === h2.tag &&
        null !== l2 &&
        ((h2 = l2),
        e67
          ? ((k3 = Kb2(c2, f2)), null != k3 && g2.unshift(tf3(c2, k3, h2)))
          : e67 || ((k3 = Kb2(c2, f2)), null != k3 && g2.push(tf3(c2, k3, h2))));
      c2 = c2.return;
    }
    0 !== g2.length && a2.push({ event: b2, listeners: g2 });
  }
  var xf2 = /\r\n?/g,
    yf2 = /\u0000|\uFFFD/g;
  function zf2(a2) {
    return ("string" === typeof a2 ? a2 : "" + a2).replace(xf2, "\n").replace(yf2, "");
  }
  function Af2(a2, b2, c2) {
    b2 = zf2(b2);
    if (zf2(a2) !== b2 && c2) throw Error(p2(425));
  }
  function Bf2() {}
  var Cf2 = null,
    Df2 = null;
  function Ef2(a2, b2) {
    return (
      "textarea" === a2 ||
      "noscript" === a2 ||
      "string" === typeof b2.children ||
      "number" === typeof b2.children ||
      ("object" === typeof b2.dangerouslySetInnerHTML &&
        null !== b2.dangerouslySetInnerHTML &&
        null != b2.dangerouslySetInnerHTML.__html)
    );
  }
  var Ff2 = "function" === typeof setTimeout ? setTimeout : void 0,
    Gf2 = "function" === typeof clearTimeout ? clearTimeout : void 0,
    Hf2 = "function" === typeof Promise ? Promise : void 0,
    Jf2 =
      "function" === typeof queueMicrotask
        ? queueMicrotask
        : "undefined" !== typeof Hf2
          ? function (a2) {
              return Hf2.resolve(null).then(a2).catch(If2);
            }
          : Ff2;
  function If2(a2) {
    setTimeout(function () {
      throw a2;
    });
  }
  function Kf2(a2, b2) {
    var c2 = b2,
      d3 = 0;
    do {
      var e67 = c2.nextSibling;
      a2.removeChild(c2);
      if (e67 && 8 === e67.nodeType)
        if (((c2 = e67.data), "/$" === c2)) {
          if (0 === d3) {
            a2.removeChild(e67);
            bd2(b2);
            return;
          }
          d3--;
        } else ("$" !== c2 && "$?" !== c2 && "$!" !== c2) || d3++;
      c2 = e67;
    } while (c2);
    bd2(b2);
  }
  function Lf2(a2) {
    for (; null != a2; a2 = a2.nextSibling) {
      var b2 = a2.nodeType;
      if (1 === b2 || 3 === b2) break;
      if (8 === b2) {
        b2 = a2.data;
        if ("$" === b2 || "$!" === b2 || "$?" === b2) break;
        if ("/$" === b2) return null;
      }
    }
    return a2;
  }
  function Mf2(a2) {
    a2 = a2.previousSibling;
    for (var b2 = 0; a2; ) {
      if (8 === a2.nodeType) {
        var c2 = a2.data;
        if ("$" === c2 || "$!" === c2 || "$?" === c2) {
          if (0 === b2) return a2;
          b2--;
        } else "/$" === c2 && b2++;
      }
      a2 = a2.previousSibling;
    }
    return null;
  }
  var Nf2 = Math.random().toString(36).slice(2),
    Of2 = "__reactFiber$" + Nf2,
    Pf2 = "__reactProps$" + Nf2,
    uf2 = "__reactContainer$" + Nf2,
    of2 = "__reactEvents$" + Nf2,
    Qf2 = "__reactListeners$" + Nf2,
    Rf2 = "__reactHandles$" + Nf2;
  function Wc2(a2) {
    var b2 = a2[Of2];
    if (b2) return b2;
    for (var c2 = a2.parentNode; c2; ) {
      if ((b2 = c2[uf2] || c2[Of2])) {
        c2 = b2.alternate;
        if (null !== b2.child || (null !== c2 && null !== c2.child))
          for (a2 = Mf2(a2); null !== a2; ) {
            if ((c2 = a2[Of2])) return c2;
            a2 = Mf2(a2);
          }
        return b2;
      }
      a2 = c2;
      c2 = a2.parentNode;
    }
    return null;
  }
  function Cb2(a2) {
    a2 = a2[Of2] || a2[uf2];
    return !a2 || (5 !== a2.tag && 6 !== a2.tag && 13 !== a2.tag && 3 !== a2.tag) ? null : a2;
  }
  function ue2(a2) {
    if (5 === a2.tag || 6 === a2.tag) return a2.stateNode;
    throw Error(p2(33));
  }
  function Db2(a2) {
    return a2[Pf2] || null;
  }
  var Sf2 = [],
    Tf3 = -1;
  function Uf2(a2) {
    return { current: a2 };
  }
  function E2(a2) {
    0 > Tf3 || ((a2.current = Sf2[Tf3]), (Sf2[Tf3] = null), Tf3--);
  }
  function G3(a2, b2) {
    Tf3++;
    Sf2[Tf3] = a2.current;
    a2.current = b2;
  }
  var Vf2 = {},
    H2 = Uf2(Vf2),
    Wf2 = Uf2(false),
    Xf2 = Vf2;
  function Yf2(a2, b2) {
    var c2 = a2.type.contextTypes;
    if (!c2) return Vf2;
    var d3 = a2.stateNode;
    if (d3 && d3.__reactInternalMemoizedUnmaskedChildContext === b2)
      return d3.__reactInternalMemoizedMaskedChildContext;
    var e67 = {},
      f2;
    for (f2 in c2) e67[f2] = b2[f2];
    d3 &&
      ((a2 = a2.stateNode),
      (a2.__reactInternalMemoizedUnmaskedChildContext = b2),
      (a2.__reactInternalMemoizedMaskedChildContext = e67));
    return e67;
  }
  function Zf2(a2) {
    a2 = a2.childContextTypes;
    return null !== a2 && void 0 !== a2;
  }
  function $f2() {
    E2(Wf2);
    E2(H2);
  }
  function ag2(a2, b2, c2) {
    if (H2.current !== Vf2) throw Error(p2(168));
    G3(H2, b2);
    G3(Wf2, c2);
  }
  function bg2(a2, b2, c2) {
    var d3 = a2.stateNode;
    b2 = b2.childContextTypes;
    if ("function" !== typeof d3.getChildContext) return c2;
    d3 = d3.getChildContext();
    for (var e67 in d3) if (!(e67 in b2)) throw Error(p2(108, Ra2(a2) || "Unknown", e67));
    return A2({}, c2, d3);
  }
  function cg(a2) {
    a2 = ((a2 = a2.stateNode) && a2.__reactInternalMemoizedMergedChildContext) || Vf2;
    Xf2 = H2.current;
    G3(H2, a2);
    G3(Wf2, Wf2.current);
    return true;
  }
  function dg(a2, b2, c2) {
    var d3 = a2.stateNode;
    if (!d3) throw Error(p2(169));
    c2
      ? ((a2 = bg2(a2, b2, Xf2)), (d3.__reactInternalMemoizedMergedChildContext = a2), E2(Wf2), E2(H2), G3(H2, a2))
      : E2(Wf2);
    G3(Wf2, c2);
  }
  var eg = null,
    fg = false,
    gg = false;
  function hg(a2) {
    null === eg ? (eg = [a2]) : eg.push(a2);
  }
  function ig2(a2) {
    fg = true;
    hg(a2);
  }
  function jg2() {
    if (!gg && null !== eg) {
      gg = true;
      var a2 = 0,
        b2 = C3;
      try {
        var c2 = eg;
        for (C3 = 1; a2 < c2.length; a2++) {
          var d3 = c2[a2];
          do d3 = d3(true);
          while (null !== d3);
        }
        eg = null;
        fg = false;
      } catch (e67) {
        throw (null !== eg && (eg = eg.slice(a2 + 1)), ac2(fc2, jg2), e67);
      } finally {
        ((C3 = b2), (gg = false));
      }
    }
    return null;
  }
  var kg2 = [],
    lg = 0,
    mg = null,
    ng = 0,
    og = [],
    pg = 0,
    qg2 = null,
    rg = 1,
    sg = "";
  function tg(a2, b2) {
    kg2[lg++] = ng;
    kg2[lg++] = mg;
    mg = a2;
    ng = b2;
  }
  function ug(a2, b2, c2) {
    og[pg++] = rg;
    og[pg++] = sg;
    og[pg++] = qg2;
    qg2 = a2;
    var d3 = rg;
    a2 = sg;
    var e67 = 32 - oc2(d3) - 1;
    d3 &= ~(1 << e67);
    c2 += 1;
    var f2 = 32 - oc2(b2) + e67;
    if (30 < f2) {
      var g2 = e67 - (e67 % 5);
      f2 = (d3 & ((1 << g2) - 1)).toString(32);
      d3 >>= g2;
      e67 -= g2;
      rg = (1 << (32 - oc2(b2) + e67)) | (c2 << e67) | d3;
      sg = f2 + a2;
    } else ((rg = (1 << f2) | (c2 << e67) | d3), (sg = a2));
  }
  function vg(a2) {
    null !== a2.return && (tg(a2, 1), ug(a2, 1, 0));
  }
  function wg2(a2) {
    for (; a2 === mg; ) ((mg = kg2[--lg]), (kg2[lg] = null), (ng = kg2[--lg]), (kg2[lg] = null));
    for (; a2 === qg2; )
      ((qg2 = og[--pg]), (og[pg] = null), (sg = og[--pg]), (og[pg] = null), (rg = og[--pg]), (og[pg] = null));
  }
  var xg = null,
    yg = null,
    I2 = false,
    zg2 = null;
  function Ag2(a2, b2) {
    var c2 = Bg2(5, null, null, 0);
    c2.elementType = "DELETED";
    c2.stateNode = b2;
    c2.return = a2;
    b2 = a2.deletions;
    null === b2 ? ((a2.deletions = [c2]), (a2.flags |= 16)) : b2.push(c2);
  }
  function Cg2(a2, b2) {
    switch (a2.tag) {
      case 5:
        var c2 = a2.type;
        b2 = 1 !== b2.nodeType || c2.toLowerCase() !== b2.nodeName.toLowerCase() ? null : b2;
        return null !== b2 ? ((a2.stateNode = b2), (xg = a2), (yg = Lf2(b2.firstChild)), true) : false;
      case 6:
        return (
          (b2 = "" === a2.pendingProps || 3 !== b2.nodeType ? null : b2),
          null !== b2 ? ((a2.stateNode = b2), (xg = a2), (yg = null), true) : false
        );
      case 13:
        return (
          (b2 = 8 !== b2.nodeType ? null : b2),
          null !== b2
            ? ((c2 = null !== qg2 ? { id: rg, overflow: sg } : null),
              (a2.memoizedState = { dehydrated: b2, treeContext: c2, retryLane: 1073741824 }),
              (c2 = Bg2(18, null, null, 0)),
              (c2.stateNode = b2),
              (c2.return = a2),
              (a2.child = c2),
              (xg = a2),
              (yg = null),
              true)
            : false
        );
      default:
        return false;
    }
  }
  function Dg2(a2) {
    return 0 !== (a2.mode & 1) && 0 === (a2.flags & 128);
  }
  function Eg2(a2) {
    if (I2) {
      var b2 = yg;
      if (b2) {
        var c2 = b2;
        if (!Cg2(a2, b2)) {
          if (Dg2(a2)) throw Error(p2(418));
          b2 = Lf2(c2.nextSibling);
          var d3 = xg;
          b2 && Cg2(a2, b2) ? Ag2(d3, c2) : ((a2.flags = (a2.flags & -4097) | 2), (I2 = false), (xg = a2));
        }
      } else {
        if (Dg2(a2)) throw Error(p2(418));
        a2.flags = (a2.flags & -4097) | 2;
        I2 = false;
        xg = a2;
      }
    }
  }
  function Fg2(a2) {
    for (a2 = a2.return; null !== a2 && 5 !== a2.tag && 3 !== a2.tag && 13 !== a2.tag; ) a2 = a2.return;
    xg = a2;
  }
  function Gg2(a2) {
    if (a2 !== xg) return false;
    if (!I2) return (Fg2(a2), (I2 = true), false);
    var b2;
    (b2 = 3 !== a2.tag) &&
      !(b2 = 5 !== a2.tag) &&
      ((b2 = a2.type), (b2 = "head" !== b2 && "body" !== b2 && !Ef2(a2.type, a2.memoizedProps)));
    if (b2 && (b2 = yg)) {
      if (Dg2(a2)) throw (Hg2(), Error(p2(418)));
      for (; b2; ) (Ag2(a2, b2), (b2 = Lf2(b2.nextSibling)));
    }
    Fg2(a2);
    if (13 === a2.tag) {
      a2 = a2.memoizedState;
      a2 = null !== a2 ? a2.dehydrated : null;
      if (!a2) throw Error(p2(317));
      a: {
        a2 = a2.nextSibling;
        for (b2 = 0; a2; ) {
          if (8 === a2.nodeType) {
            var c2 = a2.data;
            if ("/$" === c2) {
              if (0 === b2) {
                yg = Lf2(a2.nextSibling);
                break a;
              }
              b2--;
            } else ("$" !== c2 && "$!" !== c2 && "$?" !== c2) || b2++;
          }
          a2 = a2.nextSibling;
        }
        yg = null;
      }
    } else yg = xg ? Lf2(a2.stateNode.nextSibling) : null;
    return true;
  }
  function Hg2() {
    for (var a2 = yg; a2; ) a2 = Lf2(a2.nextSibling);
  }
  function Ig2() {
    yg = xg = null;
    I2 = false;
  }
  function Jg2(a2) {
    null === zg2 ? (zg2 = [a2]) : zg2.push(a2);
  }
  var Kg2 = ua2.ReactCurrentBatchConfig;
  function Lg2(a2, b2, c2) {
    a2 = c2.ref;
    if (null !== a2 && "function" !== typeof a2 && "object" !== typeof a2) {
      if (c2._owner) {
        c2 = c2._owner;
        if (c2) {
          if (1 !== c2.tag) throw Error(p2(309));
          var d3 = c2.stateNode;
        }
        if (!d3) throw Error(p2(147, a2));
        var e67 = d3,
          f2 = "" + a2;
        if (null !== b2 && null !== b2.ref && "function" === typeof b2.ref && b2.ref._stringRef === f2) return b2.ref;
        b2 = function (a3) {
          var b3 = e67.refs;
          null === a3 ? delete b3[f2] : (b3[f2] = a3);
        };
        b2._stringRef = f2;
        return b2;
      }
      if ("string" !== typeof a2) throw Error(p2(284));
      if (!c2._owner) throw Error(p2(290, a2));
    }
    return a2;
  }
  function Mg2(a2, b2) {
    a2 = Object.prototype.toString.call(b2);
    throw Error(p2(31, "[object Object]" === a2 ? "object with keys {" + Object.keys(b2).join(", ") + "}" : a2));
  }
  function Ng2(a2) {
    var b2 = a2._init;
    return b2(a2._payload);
  }
  function Og2(a2) {
    function b2(b3, c3) {
      if (a2) {
        var d4 = b3.deletions;
        null === d4 ? ((b3.deletions = [c3]), (b3.flags |= 16)) : d4.push(c3);
      }
    }
    function c2(c3, d4) {
      if (!a2) return null;
      for (; null !== d4; ) (b2(c3, d4), (d4 = d4.sibling));
      return null;
    }
    function d3(a3, b3) {
      for (a3 = /* @__PURE__ */ new Map(); null !== b3; )
        (null !== b3.key ? a3.set(b3.key, b3) : a3.set(b3.index, b3), (b3 = b3.sibling));
      return a3;
    }
    function e67(a3, b3) {
      a3 = Pg2(a3, b3);
      a3.index = 0;
      a3.sibling = null;
      return a3;
    }
    function f2(b3, c3, d4) {
      b3.index = d4;
      if (!a2) return ((b3.flags |= 1048576), c3);
      d4 = b3.alternate;
      if (null !== d4) return ((d4 = d4.index), d4 < c3 ? ((b3.flags |= 2), c3) : d4);
      b3.flags |= 2;
      return c3;
    }
    function g2(b3) {
      a2 && null === b3.alternate && (b3.flags |= 2);
      return b3;
    }
    function h2(a3, b3, c3, d4) {
      if (null === b3 || 6 !== b3.tag) return ((b3 = Qg(c3, a3.mode, d4)), (b3.return = a3), b3);
      b3 = e67(b3, c3);
      b3.return = a3;
      return b3;
    }
    function k3(a3, b3, c3, d4) {
      var f3 = c3.type;
      if (f3 === ya2) return m2(a3, b3, c3.props.children, d4, c3.key);
      if (
        null !== b3 &&
        (b3.elementType === f3 || ("object" === typeof f3 && null !== f3 && f3.$$typeof === Ha2 && Ng2(f3) === b3.type))
      )
        return ((d4 = e67(b3, c3.props)), (d4.ref = Lg2(a3, b3, c3)), (d4.return = a3), d4);
      d4 = Rg2(c3.type, c3.key, c3.props, null, a3.mode, d4);
      d4.ref = Lg2(a3, b3, c3);
      d4.return = a3;
      return d4;
    }
    function l2(a3, b3, c3, d4) {
      if (
        null === b3 ||
        4 !== b3.tag ||
        b3.stateNode.containerInfo !== c3.containerInfo ||
        b3.stateNode.implementation !== c3.implementation
      )
        return ((b3 = Sg2(c3, a3.mode, d4)), (b3.return = a3), b3);
      b3 = e67(b3, c3.children || []);
      b3.return = a3;
      return b3;
    }
    function m2(a3, b3, c3, d4, f3) {
      if (null === b3 || 7 !== b3.tag) return ((b3 = Tg2(c3, a3.mode, d4, f3)), (b3.return = a3), b3);
      b3 = e67(b3, c3);
      b3.return = a3;
      return b3;
    }
    function q3(a3, b3, c3) {
      if (("string" === typeof b3 && "" !== b3) || "number" === typeof b3)
        return ((b3 = Qg("" + b3, a3.mode, c3)), (b3.return = a3), b3);
      if ("object" === typeof b3 && null !== b3) {
        switch (b3.$$typeof) {
          case va2:
            return (
              (c3 = Rg2(b3.type, b3.key, b3.props, null, a3.mode, c3)),
              (c3.ref = Lg2(a3, null, b3)),
              (c3.return = a3),
              c3
            );
          case wa2:
            return ((b3 = Sg2(b3, a3.mode, c3)), (b3.return = a3), b3);
          case Ha2:
            var d4 = b3._init;
            return q3(a3, d4(b3._payload), c3);
        }
        if (eb2(b3) || Ka2(b3)) return ((b3 = Tg2(b3, a3.mode, c3, null)), (b3.return = a3), b3);
        Mg2(a3, b3);
      }
      return null;
    }
    function r2(a3, b3, c3, d4) {
      var e68 = null !== b3 ? b3.key : null;
      if (("string" === typeof c3 && "" !== c3) || "number" === typeof c3)
        return null !== e68 ? null : h2(a3, b3, "" + c3, d4);
      if ("object" === typeof c3 && null !== c3) {
        switch (c3.$$typeof) {
          case va2:
            return c3.key === e68 ? k3(a3, b3, c3, d4) : null;
          case wa2:
            return c3.key === e68 ? l2(a3, b3, c3, d4) : null;
          case Ha2:
            return ((e68 = c3._init), r2(a3, b3, e68(c3._payload), d4));
        }
        if (eb2(c3) || Ka2(c3)) return null !== e68 ? null : m2(a3, b3, c3, d4, null);
        Mg2(a3, c3);
      }
      return null;
    }
    function y2(a3, b3, c3, d4, e68) {
      if (("string" === typeof d4 && "" !== d4) || "number" === typeof d4)
        return ((a3 = a3.get(c3) || null), h2(b3, a3, "" + d4, e68));
      if ("object" === typeof d4 && null !== d4) {
        switch (d4.$$typeof) {
          case va2:
            return ((a3 = a3.get(null === d4.key ? c3 : d4.key) || null), k3(b3, a3, d4, e68));
          case wa2:
            return ((a3 = a3.get(null === d4.key ? c3 : d4.key) || null), l2(b3, a3, d4, e68));
          case Ha2:
            var f3 = d4._init;
            return y2(a3, b3, c3, f3(d4._payload), e68);
        }
        if (eb2(d4) || Ka2(d4)) return ((a3 = a3.get(c3) || null), m2(b3, a3, d4, e68, null));
        Mg2(b3, d4);
      }
      return null;
    }
    function n2(e68, g3, h3, k4) {
      for (var l3 = null, m3 = null, u2 = g3, w2 = (g3 = 0), x2 = null; null !== u2 && w2 < h3.length; w2++) {
        u2.index > w2 ? ((x2 = u2), (u2 = null)) : (x2 = u2.sibling);
        var n3 = r2(e68, u2, h3[w2], k4);
        if (null === n3) {
          null === u2 && (u2 = x2);
          break;
        }
        a2 && u2 && null === n3.alternate && b2(e68, u2);
        g3 = f2(n3, g3, w2);
        null === m3 ? (l3 = n3) : (m3.sibling = n3);
        m3 = n3;
        u2 = x2;
      }
      if (w2 === h3.length) return (c2(e68, u2), I2 && tg(e68, w2), l3);
      if (null === u2) {
        for (; w2 < h3.length; w2++)
          ((u2 = q3(e68, h3[w2], k4)),
            null !== u2 && ((g3 = f2(u2, g3, w2)), null === m3 ? (l3 = u2) : (m3.sibling = u2), (m3 = u2)));
        I2 && tg(e68, w2);
        return l3;
      }
      for (u2 = d3(e68, u2); w2 < h3.length; w2++)
        ((x2 = y2(u2, e68, w2, h3[w2], k4)),
          null !== x2 &&
            (a2 && null !== x2.alternate && u2.delete(null === x2.key ? w2 : x2.key),
            (g3 = f2(x2, g3, w2)),
            null === m3 ? (l3 = x2) : (m3.sibling = x2),
            (m3 = x2)));
      a2 &&
        u2.forEach(function (a3) {
          return b2(e68, a3);
        });
      I2 && tg(e68, w2);
      return l3;
    }
    function t3(e68, g3, h3, k4) {
      var l3 = Ka2(h3);
      if ("function" !== typeof l3) throw Error(p2(150));
      h3 = l3.call(h3);
      if (null == h3) throw Error(p2(151));
      for (
        var u2 = (l3 = null), m3 = g3, w2 = (g3 = 0), x2 = null, n3 = h3.next();
        null !== m3 && !n3.done;
        w2++, n3 = h3.next()
      ) {
        m3.index > w2 ? ((x2 = m3), (m3 = null)) : (x2 = m3.sibling);
        var t4 = r2(e68, m3, n3.value, k4);
        if (null === t4) {
          null === m3 && (m3 = x2);
          break;
        }
        a2 && m3 && null === t4.alternate && b2(e68, m3);
        g3 = f2(t4, g3, w2);
        null === u2 ? (l3 = t4) : (u2.sibling = t4);
        u2 = t4;
        m3 = x2;
      }
      if (n3.done) return (c2(e68, m3), I2 && tg(e68, w2), l3);
      if (null === m3) {
        for (; !n3.done; w2++, n3 = h3.next())
          ((n3 = q3(e68, n3.value, k4)),
            null !== n3 && ((g3 = f2(n3, g3, w2)), null === u2 ? (l3 = n3) : (u2.sibling = n3), (u2 = n3)));
        I2 && tg(e68, w2);
        return l3;
      }
      for (m3 = d3(e68, m3); !n3.done; w2++, n3 = h3.next())
        ((n3 = y2(m3, e68, w2, n3.value, k4)),
          null !== n3 &&
            (a2 && null !== n3.alternate && m3.delete(null === n3.key ? w2 : n3.key),
            (g3 = f2(n3, g3, w2)),
            null === u2 ? (l3 = n3) : (u2.sibling = n3),
            (u2 = n3)));
      a2 &&
        m3.forEach(function (a3) {
          return b2(e68, a3);
        });
      I2 && tg(e68, w2);
      return l3;
    }
    function J2(a3, d4, f3, h3) {
      "object" === typeof f3 && null !== f3 && f3.type === ya2 && null === f3.key && (f3 = f3.props.children);
      if ("object" === typeof f3 && null !== f3) {
        switch (f3.$$typeof) {
          case va2:
            a: {
              for (var k4 = f3.key, l3 = d4; null !== l3; ) {
                if (l3.key === k4) {
                  k4 = f3.type;
                  if (k4 === ya2) {
                    if (7 === l3.tag) {
                      c2(a3, l3.sibling);
                      d4 = e67(l3, f3.props.children);
                      d4.return = a3;
                      a3 = d4;
                      break a;
                    }
                  } else if (
                    l3.elementType === k4 ||
                    ("object" === typeof k4 && null !== k4 && k4.$$typeof === Ha2 && Ng2(k4) === l3.type)
                  ) {
                    c2(a3, l3.sibling);
                    d4 = e67(l3, f3.props);
                    d4.ref = Lg2(a3, l3, f3);
                    d4.return = a3;
                    a3 = d4;
                    break a;
                  }
                  c2(a3, l3);
                  break;
                } else b2(a3, l3);
                l3 = l3.sibling;
              }
              f3.type === ya2
                ? ((d4 = Tg2(f3.props.children, a3.mode, h3, f3.key)), (d4.return = a3), (a3 = d4))
                : ((h3 = Rg2(f3.type, f3.key, f3.props, null, a3.mode, h3)),
                  (h3.ref = Lg2(a3, d4, f3)),
                  (h3.return = a3),
                  (a3 = h3));
            }
            return g2(a3);
          case wa2:
            a: {
              for (l3 = f3.key; null !== d4; ) {
                if (d4.key === l3)
                  if (
                    4 === d4.tag &&
                    d4.stateNode.containerInfo === f3.containerInfo &&
                    d4.stateNode.implementation === f3.implementation
                  ) {
                    c2(a3, d4.sibling);
                    d4 = e67(d4, f3.children || []);
                    d4.return = a3;
                    a3 = d4;
                    break a;
                  } else {
                    c2(a3, d4);
                    break;
                  }
                else b2(a3, d4);
                d4 = d4.sibling;
              }
              d4 = Sg2(f3, a3.mode, h3);
              d4.return = a3;
              a3 = d4;
            }
            return g2(a3);
          case Ha2:
            return ((l3 = f3._init), J2(a3, d4, l3(f3._payload), h3));
        }
        if (eb2(f3)) return n2(a3, d4, f3, h3);
        if (Ka2(f3)) return t3(a3, d4, f3, h3);
        Mg2(a3, f3);
      }
      return ("string" === typeof f3 && "" !== f3) || "number" === typeof f3
        ? ((f3 = "" + f3),
          null !== d4 && 6 === d4.tag
            ? (c2(a3, d4.sibling), (d4 = e67(d4, f3)), (d4.return = a3), (a3 = d4))
            : (c2(a3, d4), (d4 = Qg(f3, a3.mode, h3)), (d4.return = a3), (a3 = d4)),
          g2(a3))
        : c2(a3, d4);
    }
    return J2;
  }
  var Ug2 = Og2(true),
    Vg2 = Og2(false),
    Wg2 = Uf2(null),
    Xg = null,
    Yg = null,
    Zg = null;
  function $g() {
    Zg = Yg = Xg = null;
  }
  function ah(a2) {
    var b2 = Wg2.current;
    E2(Wg2);
    a2._currentValue = b2;
  }
  function bh(a2, b2, c2) {
    for (; null !== a2; ) {
      var d3 = a2.alternate;
      (a2.childLanes & b2) !== b2
        ? ((a2.childLanes |= b2), null !== d3 && (d3.childLanes |= b2))
        : null !== d3 && (d3.childLanes & b2) !== b2 && (d3.childLanes |= b2);
      if (a2 === c2) break;
      a2 = a2.return;
    }
  }
  function ch(a2, b2) {
    Xg = a2;
    Zg = Yg = null;
    a2 = a2.dependencies;
    null !== a2 && null !== a2.firstContext && (0 !== (a2.lanes & b2) && (dh = true), (a2.firstContext = null));
  }
  function eh(a2) {
    var b2 = a2._currentValue;
    if (Zg !== a2)
      if (((a2 = { context: a2, memoizedValue: b2, next: null }), null === Yg)) {
        if (null === Xg) throw Error(p2(308));
        Yg = a2;
        Xg.dependencies = { lanes: 0, firstContext: a2 };
      } else Yg = Yg.next = a2;
    return b2;
  }
  var fh = null;
  function gh(a2) {
    null === fh ? (fh = [a2]) : fh.push(a2);
  }
  function hh(a2, b2, c2, d3) {
    var e67 = b2.interleaved;
    null === e67 ? ((c2.next = c2), gh(b2)) : ((c2.next = e67.next), (e67.next = c2));
    b2.interleaved = c2;
    return ih(a2, d3);
  }
  function ih(a2, b2) {
    a2.lanes |= b2;
    var c2 = a2.alternate;
    null !== c2 && (c2.lanes |= b2);
    c2 = a2;
    for (a2 = a2.return; null !== a2; )
      ((a2.childLanes |= b2), (c2 = a2.alternate), null !== c2 && (c2.childLanes |= b2), (c2 = a2), (a2 = a2.return));
    return 3 === c2.tag ? c2.stateNode : null;
  }
  var jh = false;
  function kh2(a2) {
    a2.updateQueue = {
      baseState: a2.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, interleaved: null, lanes: 0 },
      effects: null,
    };
  }
  function lh(a2, b2) {
    a2 = a2.updateQueue;
    b2.updateQueue === a2 &&
      (b2.updateQueue = {
        baseState: a2.baseState,
        firstBaseUpdate: a2.firstBaseUpdate,
        lastBaseUpdate: a2.lastBaseUpdate,
        shared: a2.shared,
        effects: a2.effects,
      });
  }
  function mh(a2, b2) {
    return { eventTime: a2, lane: b2, tag: 0, payload: null, callback: null, next: null };
  }
  function nh(a2, b2, c2) {
    var d3 = a2.updateQueue;
    if (null === d3) return null;
    d3 = d3.shared;
    if (0 !== (K3 & 2)) {
      var e67 = d3.pending;
      null === e67 ? (b2.next = b2) : ((b2.next = e67.next), (e67.next = b2));
      d3.pending = b2;
      return ih(a2, c2);
    }
    e67 = d3.interleaved;
    null === e67 ? ((b2.next = b2), gh(d3)) : ((b2.next = e67.next), (e67.next = b2));
    d3.interleaved = b2;
    return ih(a2, c2);
  }
  function oh(a2, b2, c2) {
    b2 = b2.updateQueue;
    if (null !== b2 && ((b2 = b2.shared), 0 !== (c2 & 4194240))) {
      var d3 = b2.lanes;
      d3 &= a2.pendingLanes;
      c2 |= d3;
      b2.lanes = c2;
      Cc2(a2, c2);
    }
  }
  function ph(a2, b2) {
    var c2 = a2.updateQueue,
      d3 = a2.alternate;
    if (null !== d3 && ((d3 = d3.updateQueue), c2 === d3)) {
      var e67 = null,
        f2 = null;
      c2 = c2.firstBaseUpdate;
      if (null !== c2) {
        do {
          var g2 = {
            eventTime: c2.eventTime,
            lane: c2.lane,
            tag: c2.tag,
            payload: c2.payload,
            callback: c2.callback,
            next: null,
          };
          null === f2 ? (e67 = f2 = g2) : (f2 = f2.next = g2);
          c2 = c2.next;
        } while (null !== c2);
        null === f2 ? (e67 = f2 = b2) : (f2 = f2.next = b2);
      } else e67 = f2 = b2;
      c2 = {
        baseState: d3.baseState,
        firstBaseUpdate: e67,
        lastBaseUpdate: f2,
        shared: d3.shared,
        effects: d3.effects,
      };
      a2.updateQueue = c2;
      return;
    }
    a2 = c2.lastBaseUpdate;
    null === a2 ? (c2.firstBaseUpdate = b2) : (a2.next = b2);
    c2.lastBaseUpdate = b2;
  }
  function qh(a2, b2, c2, d3) {
    var e67 = a2.updateQueue;
    jh = false;
    var f2 = e67.firstBaseUpdate,
      g2 = e67.lastBaseUpdate,
      h2 = e67.shared.pending;
    if (null !== h2) {
      e67.shared.pending = null;
      var k3 = h2,
        l2 = k3.next;
      k3.next = null;
      null === g2 ? (f2 = l2) : (g2.next = l2);
      g2 = k3;
      var m2 = a2.alternate;
      null !== m2 &&
        ((m2 = m2.updateQueue),
        (h2 = m2.lastBaseUpdate),
        h2 !== g2 && (null === h2 ? (m2.firstBaseUpdate = l2) : (h2.next = l2), (m2.lastBaseUpdate = k3)));
    }
    if (null !== f2) {
      var q3 = e67.baseState;
      g2 = 0;
      m2 = l2 = k3 = null;
      h2 = f2;
      do {
        var r2 = h2.lane,
          y2 = h2.eventTime;
        if ((d3 & r2) === r2) {
          null !== m2 &&
            (m2 = m2.next =
              {
                eventTime: y2,
                lane: 0,
                tag: h2.tag,
                payload: h2.payload,
                callback: h2.callback,
                next: null,
              });
          a: {
            var n2 = a2,
              t3 = h2;
            r2 = b2;
            y2 = c2;
            switch (t3.tag) {
              case 1:
                n2 = t3.payload;
                if ("function" === typeof n2) {
                  q3 = n2.call(y2, q3, r2);
                  break a;
                }
                q3 = n2;
                break a;
              case 3:
                n2.flags = (n2.flags & -65537) | 128;
              case 0:
                n2 = t3.payload;
                r2 = "function" === typeof n2 ? n2.call(y2, q3, r2) : n2;
                if (null === r2 || void 0 === r2) break a;
                q3 = A2({}, q3, r2);
                break a;
              case 2:
                jh = true;
            }
          }
          null !== h2.callback &&
            0 !== h2.lane &&
            ((a2.flags |= 64), (r2 = e67.effects), null === r2 ? (e67.effects = [h2]) : r2.push(h2));
        } else
          ((y2 = { eventTime: y2, lane: r2, tag: h2.tag, payload: h2.payload, callback: h2.callback, next: null }),
            null === m2 ? ((l2 = m2 = y2), (k3 = q3)) : (m2 = m2.next = y2),
            (g2 |= r2));
        h2 = h2.next;
        if (null === h2)
          if (((h2 = e67.shared.pending), null === h2)) break;
          else ((r2 = h2), (h2 = r2.next), (r2.next = null), (e67.lastBaseUpdate = r2), (e67.shared.pending = null));
      } while (1);
      null === m2 && (k3 = q3);
      e67.baseState = k3;
      e67.firstBaseUpdate = l2;
      e67.lastBaseUpdate = m2;
      b2 = e67.shared.interleaved;
      if (null !== b2) {
        e67 = b2;
        do ((g2 |= e67.lane), (e67 = e67.next));
        while (e67 !== b2);
      } else null === f2 && (e67.shared.lanes = 0);
      rh |= g2;
      a2.lanes = g2;
      a2.memoizedState = q3;
    }
  }
  function sh(a2, b2, c2) {
    a2 = b2.effects;
    b2.effects = null;
    if (null !== a2)
      for (b2 = 0; b2 < a2.length; b2++) {
        var d3 = a2[b2],
          e67 = d3.callback;
        if (null !== e67) {
          d3.callback = null;
          d3 = c2;
          if ("function" !== typeof e67) throw Error(p2(191, e67));
          e67.call(d3);
        }
      }
  }
  var th2 = {},
    uh = Uf2(th2),
    vh2 = Uf2(th2),
    wh = Uf2(th2);
  function xh(a2) {
    if (a2 === th2) throw Error(p2(174));
    return a2;
  }
  function yh(a2, b2) {
    G3(wh, b2);
    G3(vh2, a2);
    G3(uh, th2);
    a2 = b2.nodeType;
    switch (a2) {
      case 9:
      case 11:
        b2 = (b2 = b2.documentElement) ? b2.namespaceURI : lb2(null, "");
        break;
      default:
        ((a2 = 8 === a2 ? b2.parentNode : b2), (b2 = a2.namespaceURI || null), (a2 = a2.tagName), (b2 = lb2(b2, a2)));
    }
    E2(uh);
    G3(uh, b2);
  }
  function zh() {
    E2(uh);
    E2(vh2);
    E2(wh);
  }
  function Ah(a2) {
    xh(wh.current);
    var b2 = xh(uh.current);
    var c2 = lb2(b2, a2.type);
    b2 !== c2 && (G3(vh2, a2), G3(uh, c2));
  }
  function Bh(a2) {
    vh2.current === a2 && (E2(uh), E2(vh2));
  }
  var L2 = Uf2(0);
  function Ch(a2) {
    for (var b2 = a2; null !== b2; ) {
      if (13 === b2.tag) {
        var c2 = b2.memoizedState;
        if (null !== c2 && ((c2 = c2.dehydrated), null === c2 || "$?" === c2.data || "$!" === c2.data)) return b2;
      } else if (19 === b2.tag && void 0 !== b2.memoizedProps.revealOrder) {
        if (0 !== (b2.flags & 128)) return b2;
      } else if (null !== b2.child) {
        b2.child.return = b2;
        b2 = b2.child;
        continue;
      }
      if (b2 === a2) break;
      for (; null === b2.sibling; ) {
        if (null === b2.return || b2.return === a2) return null;
        b2 = b2.return;
      }
      b2.sibling.return = b2.return;
      b2 = b2.sibling;
    }
    return null;
  }
  var Dh = [];
  function Eh() {
    for (var a2 = 0; a2 < Dh.length; a2++) Dh[a2]._workInProgressVersionPrimary = null;
    Dh.length = 0;
  }
  var Fh = ua2.ReactCurrentDispatcher,
    Gh = ua2.ReactCurrentBatchConfig,
    Hh = 0,
    M2 = null,
    N3 = null,
    O2 = null,
    Ih = false,
    Jh = false,
    Kh = 0,
    Lh = 0;
  function P2() {
    throw Error(p2(321));
  }
  function Mh(a2, b2) {
    if (null === b2) return false;
    for (var c2 = 0; c2 < b2.length && c2 < a2.length; c2++) if (!He2(a2[c2], b2[c2])) return false;
    return true;
  }
  function Nh(a2, b2, c2, d3, e67, f2) {
    Hh = f2;
    M2 = b2;
    b2.memoizedState = null;
    b2.updateQueue = null;
    b2.lanes = 0;
    Fh.current = null === a2 || null === a2.memoizedState ? Oh : Ph;
    a2 = c2(d3, e67);
    if (Jh) {
      f2 = 0;
      do {
        Jh = false;
        Kh = 0;
        if (25 <= f2) throw Error(p2(301));
        f2 += 1;
        O2 = N3 = null;
        b2.updateQueue = null;
        Fh.current = Qh;
        a2 = c2(d3, e67);
      } while (Jh);
    }
    Fh.current = Rh;
    b2 = null !== N3 && null !== N3.next;
    Hh = 0;
    O2 = N3 = M2 = null;
    Ih = false;
    if (b2) throw Error(p2(300));
    return a2;
  }
  function Sh() {
    var a2 = 0 !== Kh;
    Kh = 0;
    return a2;
  }
  function Th() {
    var a2 = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    null === O2 ? (M2.memoizedState = O2 = a2) : (O2 = O2.next = a2);
    return O2;
  }
  function Uh() {
    if (null === N3) {
      var a2 = M2.alternate;
      a2 = null !== a2 ? a2.memoizedState : null;
    } else a2 = N3.next;
    var b2 = null === O2 ? M2.memoizedState : O2.next;
    if (null !== b2) ((O2 = b2), (N3 = a2));
    else {
      if (null === a2) throw Error(p2(310));
      N3 = a2;
      a2 = {
        memoizedState: N3.memoizedState,
        baseState: N3.baseState,
        baseQueue: N3.baseQueue,
        queue: N3.queue,
        next: null,
      };
      null === O2 ? (M2.memoizedState = O2 = a2) : (O2 = O2.next = a2);
    }
    return O2;
  }
  function Vh(a2, b2) {
    return "function" === typeof b2 ? b2(a2) : b2;
  }
  function Wh(a2) {
    var b2 = Uh(),
      c2 = b2.queue;
    if (null === c2) throw Error(p2(311));
    c2.lastRenderedReducer = a2;
    var d3 = N3,
      e67 = d3.baseQueue,
      f2 = c2.pending;
    if (null !== f2) {
      if (null !== e67) {
        var g2 = e67.next;
        e67.next = f2.next;
        f2.next = g2;
      }
      d3.baseQueue = e67 = f2;
      c2.pending = null;
    }
    if (null !== e67) {
      f2 = e67.next;
      d3 = d3.baseState;
      var h2 = (g2 = null),
        k3 = null,
        l2 = f2;
      do {
        var m2 = l2.lane;
        if ((Hh & m2) === m2)
          (null !== k3 &&
            (k3 = k3.next =
              { lane: 0, action: l2.action, hasEagerState: l2.hasEagerState, eagerState: l2.eagerState, next: null }),
            (d3 = l2.hasEagerState ? l2.eagerState : a2(d3, l2.action)));
        else {
          var q3 = {
            lane: m2,
            action: l2.action,
            hasEagerState: l2.hasEagerState,
            eagerState: l2.eagerState,
            next: null,
          };
          null === k3 ? ((h2 = k3 = q3), (g2 = d3)) : (k3 = k3.next = q3);
          M2.lanes |= m2;
          rh |= m2;
        }
        l2 = l2.next;
      } while (null !== l2 && l2 !== f2);
      null === k3 ? (g2 = d3) : (k3.next = h2);
      He2(d3, b2.memoizedState) || (dh = true);
      b2.memoizedState = d3;
      b2.baseState = g2;
      b2.baseQueue = k3;
      c2.lastRenderedState = d3;
    }
    a2 = c2.interleaved;
    if (null !== a2) {
      e67 = a2;
      do ((f2 = e67.lane), (M2.lanes |= f2), (rh |= f2), (e67 = e67.next));
      while (e67 !== a2);
    } else null === e67 && (c2.lanes = 0);
    return [b2.memoizedState, c2.dispatch];
  }
  function Xh(a2) {
    var b2 = Uh(),
      c2 = b2.queue;
    if (null === c2) throw Error(p2(311));
    c2.lastRenderedReducer = a2;
    var d3 = c2.dispatch,
      e67 = c2.pending,
      f2 = b2.memoizedState;
    if (null !== e67) {
      c2.pending = null;
      var g2 = (e67 = e67.next);
      do ((f2 = a2(f2, g2.action)), (g2 = g2.next));
      while (g2 !== e67);
      He2(f2, b2.memoizedState) || (dh = true);
      b2.memoizedState = f2;
      null === b2.baseQueue && (b2.baseState = f2);
      c2.lastRenderedState = f2;
    }
    return [f2, d3];
  }
  function Yh() {}
  function Zh(a2, b2) {
    var c2 = M2,
      d3 = Uh(),
      e67 = b2(),
      f2 = !He2(d3.memoizedState, e67);
    f2 && ((d3.memoizedState = e67), (dh = true));
    d3 = d3.queue;
    $h(ai2.bind(null, c2, d3, a2), [a2]);
    if (d3.getSnapshot !== b2 || f2 || (null !== O2 && O2.memoizedState.tag & 1)) {
      c2.flags |= 2048;
      bi2(9, ci2.bind(null, c2, d3, e67, b2), void 0, null);
      if (null === Q2) throw Error(p2(349));
      0 !== (Hh & 30) || di2(c2, b2, e67);
    }
    return e67;
  }
  function di2(a2, b2, c2) {
    a2.flags |= 16384;
    a2 = { getSnapshot: b2, value: c2 };
    b2 = M2.updateQueue;
    null === b2
      ? ((b2 = { lastEffect: null, stores: null }), (M2.updateQueue = b2), (b2.stores = [a2]))
      : ((c2 = b2.stores), null === c2 ? (b2.stores = [a2]) : c2.push(a2));
  }
  function ci2(a2, b2, c2, d3) {
    b2.value = c2;
    b2.getSnapshot = d3;
    ei2(b2) && fi3(a2);
  }
  function ai2(a2, b2, c2) {
    return c2(function () {
      ei2(b2) && fi3(a2);
    });
  }
  function ei2(a2) {
    var b2 = a2.getSnapshot;
    a2 = a2.value;
    try {
      var c2 = b2();
      return !He2(a2, c2);
    } catch (d3) {
      return true;
    }
  }
  function fi3(a2) {
    var b2 = ih(a2, 1);
    null !== b2 && gi2(b2, a2, 1, -1);
  }
  function hi2(a2) {
    var b2 = Th();
    "function" === typeof a2 && (a2 = a2());
    b2.memoizedState = b2.baseState = a2;
    a2 = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: Vh, lastRenderedState: a2 };
    b2.queue = a2;
    a2 = a2.dispatch = ii2.bind(null, M2, a2);
    return [b2.memoizedState, a2];
  }
  function bi2(a2, b2, c2, d3) {
    a2 = { tag: a2, create: b2, destroy: c2, deps: d3, next: null };
    b2 = M2.updateQueue;
    null === b2
      ? ((b2 = { lastEffect: null, stores: null }), (M2.updateQueue = b2), (b2.lastEffect = a2.next = a2))
      : ((c2 = b2.lastEffect),
        null === c2
          ? (b2.lastEffect = a2.next = a2)
          : ((d3 = c2.next), (c2.next = a2), (a2.next = d3), (b2.lastEffect = a2)));
    return a2;
  }
  function ji2() {
    return Uh().memoizedState;
  }
  function ki2(a2, b2, c2, d3) {
    var e67 = Th();
    M2.flags |= a2;
    e67.memoizedState = bi2(1 | b2, c2, void 0, void 0 === d3 ? null : d3);
  }
  function li2(a2, b2, c2, d3) {
    var e67 = Uh();
    d3 = void 0 === d3 ? null : d3;
    var f2 = void 0;
    if (null !== N3) {
      var g2 = N3.memoizedState;
      f2 = g2.destroy;
      if (null !== d3 && Mh(d3, g2.deps)) {
        e67.memoizedState = bi2(b2, c2, f2, d3);
        return;
      }
    }
    M2.flags |= a2;
    e67.memoizedState = bi2(1 | b2, c2, f2, d3);
  }
  function mi2(a2, b2) {
    return ki2(8390656, 8, a2, b2);
  }
  function $h(a2, b2) {
    return li2(2048, 8, a2, b2);
  }
  function ni2(a2, b2) {
    return li2(4, 2, a2, b2);
  }
  function oi2(a2, b2) {
    return li2(4, 4, a2, b2);
  }
  function pi2(a2, b2) {
    if ("function" === typeof b2)
      return (
        (a2 = a2()),
        b2(a2),
        function () {
          b2(null);
        }
      );
    if (null !== b2 && void 0 !== b2)
      return (
        (a2 = a2()),
        (b2.current = a2),
        function () {
          b2.current = null;
        }
      );
  }
  function qi2(a2, b2, c2) {
    c2 = null !== c2 && void 0 !== c2 ? c2.concat([a2]) : null;
    return li2(4, 4, pi2.bind(null, b2, a2), c2);
  }
  function ri2() {}
  function si2(a2, b2) {
    var c2 = Uh();
    b2 = void 0 === b2 ? null : b2;
    var d3 = c2.memoizedState;
    if (null !== d3 && null !== b2 && Mh(b2, d3[1])) return d3[0];
    c2.memoizedState = [a2, b2];
    return a2;
  }
  function ti2(a2, b2) {
    var c2 = Uh();
    b2 = void 0 === b2 ? null : b2;
    var d3 = c2.memoizedState;
    if (null !== d3 && null !== b2 && Mh(b2, d3[1])) return d3[0];
    a2 = a2();
    c2.memoizedState = [a2, b2];
    return a2;
  }
  function ui2(a2, b2, c2) {
    if (0 === (Hh & 21)) return (a2.baseState && ((a2.baseState = false), (dh = true)), (a2.memoizedState = c2));
    He2(c2, b2) || ((c2 = yc2()), (M2.lanes |= c2), (rh |= c2), (a2.baseState = true));
    return b2;
  }
  function vi2(a2, b2) {
    var c2 = C3;
    C3 = 0 !== c2 && 4 > c2 ? c2 : 4;
    a2(true);
    var d3 = Gh.transition;
    Gh.transition = {};
    try {
      (a2(false), b2());
    } finally {
      ((C3 = c2), (Gh.transition = d3));
    }
  }
  function wi2() {
    return Uh().memoizedState;
  }
  function xi2(a2, b2, c2) {
    var d3 = yi2(a2);
    c2 = { lane: d3, action: c2, hasEagerState: false, eagerState: null, next: null };
    if (zi2(a2)) Ai2(b2, c2);
    else if (((c2 = hh(a2, b2, c2, d3)), null !== c2)) {
      var e67 = R2();
      gi2(c2, a2, d3, e67);
      Bi2(c2, b2, d3);
    }
  }
  function ii2(a2, b2, c2) {
    var d3 = yi2(a2),
      e67 = { lane: d3, action: c2, hasEagerState: false, eagerState: null, next: null };
    if (zi2(a2)) Ai2(b2, e67);
    else {
      var f2 = a2.alternate;
      if (0 === a2.lanes && (null === f2 || 0 === f2.lanes) && ((f2 = b2.lastRenderedReducer), null !== f2))
        try {
          var g2 = b2.lastRenderedState,
            h2 = f2(g2, c2);
          e67.hasEagerState = true;
          e67.eagerState = h2;
          if (He2(h2, g2)) {
            var k3 = b2.interleaved;
            null === k3 ? ((e67.next = e67), gh(b2)) : ((e67.next = k3.next), (k3.next = e67));
            b2.interleaved = e67;
            return;
          }
        } catch (l2) {
        } finally {
        }
      c2 = hh(a2, b2, e67, d3);
      null !== c2 && ((e67 = R2()), gi2(c2, a2, d3, e67), Bi2(c2, b2, d3));
    }
  }
  function zi2(a2) {
    var b2 = a2.alternate;
    return a2 === M2 || (null !== b2 && b2 === M2);
  }
  function Ai2(a2, b2) {
    Jh = Ih = true;
    var c2 = a2.pending;
    null === c2 ? (b2.next = b2) : ((b2.next = c2.next), (c2.next = b2));
    a2.pending = b2;
  }
  function Bi2(a2, b2, c2) {
    if (0 !== (c2 & 4194240)) {
      var d3 = b2.lanes;
      d3 &= a2.pendingLanes;
      c2 |= d3;
      b2.lanes = c2;
      Cc2(a2, c2);
    }
  }
  var Rh = {
      readContext: eh,
      useCallback: P2,
      useContext: P2,
      useEffect: P2,
      useImperativeHandle: P2,
      useInsertionEffect: P2,
      useLayoutEffect: P2,
      useMemo: P2,
      useReducer: P2,
      useRef: P2,
      useState: P2,
      useDebugValue: P2,
      useDeferredValue: P2,
      useTransition: P2,
      useMutableSource: P2,
      useSyncExternalStore: P2,
      useId: P2,
      unstable_isNewReconciler: false,
    },
    Oh = {
      readContext: eh,
      useCallback: function (a2, b2) {
        Th().memoizedState = [a2, void 0 === b2 ? null : b2];
        return a2;
      },
      useContext: eh,
      useEffect: mi2,
      useImperativeHandle: function (a2, b2, c2) {
        c2 = null !== c2 && void 0 !== c2 ? c2.concat([a2]) : null;
        return ki2(4194308, 4, pi2.bind(null, b2, a2), c2);
      },
      useLayoutEffect: function (a2, b2) {
        return ki2(4194308, 4, a2, b2);
      },
      useInsertionEffect: function (a2, b2) {
        return ki2(4, 2, a2, b2);
      },
      useMemo: function (a2, b2) {
        var c2 = Th();
        b2 = void 0 === b2 ? null : b2;
        a2 = a2();
        c2.memoizedState = [a2, b2];
        return a2;
      },
      useReducer: function (a2, b2, c2) {
        var d3 = Th();
        b2 = void 0 !== c2 ? c2(b2) : b2;
        d3.memoizedState = d3.baseState = b2;
        a2 = {
          pending: null,
          interleaved: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: a2,
          lastRenderedState: b2,
        };
        d3.queue = a2;
        a2 = a2.dispatch = xi2.bind(null, M2, a2);
        return [d3.memoizedState, a2];
      },
      useRef: function (a2) {
        var b2 = Th();
        a2 = { current: a2 };
        return (b2.memoizedState = a2);
      },
      useState: hi2,
      useDebugValue: ri2,
      useDeferredValue: function (a2) {
        return (Th().memoizedState = a2);
      },
      useTransition: function () {
        var a2 = hi2(false),
          b2 = a2[0];
        a2 = vi2.bind(null, a2[1]);
        Th().memoizedState = a2;
        return [b2, a2];
      },
      useMutableSource: function () {},
      useSyncExternalStore: function (a2, b2, c2) {
        var d3 = M2,
          e67 = Th();
        if (I2) {
          if (void 0 === c2) throw Error(p2(407));
          c2 = c2();
        } else {
          c2 = b2();
          if (null === Q2) throw Error(p2(349));
          0 !== (Hh & 30) || di2(d3, b2, c2);
        }
        e67.memoizedState = c2;
        var f2 = { value: c2, getSnapshot: b2 };
        e67.queue = f2;
        mi2(ai2.bind(null, d3, f2, a2), [a2]);
        d3.flags |= 2048;
        bi2(9, ci2.bind(null, d3, f2, c2, b2), void 0, null);
        return c2;
      },
      useId: function () {
        var a2 = Th(),
          b2 = Q2.identifierPrefix;
        if (I2) {
          var c2 = sg;
          var d3 = rg;
          c2 = (d3 & ~(1 << (32 - oc2(d3) - 1))).toString(32) + c2;
          b2 = ":" + b2 + "R" + c2;
          c2 = Kh++;
          0 < c2 && (b2 += "H" + c2.toString(32));
          b2 += ":";
        } else ((c2 = Lh++), (b2 = ":" + b2 + "r" + c2.toString(32) + ":"));
        return (a2.memoizedState = b2);
      },
      unstable_isNewReconciler: false,
    },
    Ph = {
      readContext: eh,
      useCallback: si2,
      useContext: eh,
      useEffect: $h,
      useImperativeHandle: qi2,
      useInsertionEffect: ni2,
      useLayoutEffect: oi2,
      useMemo: ti2,
      useReducer: Wh,
      useRef: ji2,
      useState: function () {
        return Wh(Vh);
      },
      useDebugValue: ri2,
      useDeferredValue: function (a2) {
        var b2 = Uh();
        return ui2(b2, N3.memoizedState, a2);
      },
      useTransition: function () {
        var a2 = Wh(Vh)[0],
          b2 = Uh().memoizedState;
        return [a2, b2];
      },
      useMutableSource: Yh,
      useSyncExternalStore: Zh,
      useId: wi2,
      unstable_isNewReconciler: false,
    },
    Qh = {
      readContext: eh,
      useCallback: si2,
      useContext: eh,
      useEffect: $h,
      useImperativeHandle: qi2,
      useInsertionEffect: ni2,
      useLayoutEffect: oi2,
      useMemo: ti2,
      useReducer: Xh,
      useRef: ji2,
      useState: function () {
        return Xh(Vh);
      },
      useDebugValue: ri2,
      useDeferredValue: function (a2) {
        var b2 = Uh();
        return null === N3 ? (b2.memoizedState = a2) : ui2(b2, N3.memoizedState, a2);
      },
      useTransition: function () {
        var a2 = Xh(Vh)[0],
          b2 = Uh().memoizedState;
        return [a2, b2];
      },
      useMutableSource: Yh,
      useSyncExternalStore: Zh,
      useId: wi2,
      unstable_isNewReconciler: false,
    };
  function Ci2(a2, b2) {
    if (a2 && a2.defaultProps) {
      b2 = A2({}, b2);
      a2 = a2.defaultProps;
      for (var c2 in a2) void 0 === b2[c2] && (b2[c2] = a2[c2]);
      return b2;
    }
    return b2;
  }
  function Di2(a2, b2, c2, d3) {
    b2 = a2.memoizedState;
    c2 = c2(d3, b2);
    c2 = null === c2 || void 0 === c2 ? b2 : A2({}, b2, c2);
    a2.memoizedState = c2;
    0 === a2.lanes && (a2.updateQueue.baseState = c2);
  }
  var Ei2 = {
    isMounted: function (a2) {
      return (a2 = a2._reactInternals) ? Vb2(a2) === a2 : false;
    },
    enqueueSetState: function (a2, b2, c2) {
      a2 = a2._reactInternals;
      var d3 = R2(),
        e67 = yi2(a2),
        f2 = mh(d3, e67);
      f2.payload = b2;
      void 0 !== c2 && null !== c2 && (f2.callback = c2);
      b2 = nh(a2, f2, e67);
      null !== b2 && (gi2(b2, a2, e67, d3), oh(b2, a2, e67));
    },
    enqueueReplaceState: function (a2, b2, c2) {
      a2 = a2._reactInternals;
      var d3 = R2(),
        e67 = yi2(a2),
        f2 = mh(d3, e67);
      f2.tag = 1;
      f2.payload = b2;
      void 0 !== c2 && null !== c2 && (f2.callback = c2);
      b2 = nh(a2, f2, e67);
      null !== b2 && (gi2(b2, a2, e67, d3), oh(b2, a2, e67));
    },
    enqueueForceUpdate: function (a2, b2) {
      a2 = a2._reactInternals;
      var c2 = R2(),
        d3 = yi2(a2),
        e67 = mh(c2, d3);
      e67.tag = 2;
      void 0 !== b2 && null !== b2 && (e67.callback = b2);
      b2 = nh(a2, e67, d3);
      null !== b2 && (gi2(b2, a2, d3, c2), oh(b2, a2, d3));
    },
  };
  function Fi2(a2, b2, c2, d3, e67, f2, g2) {
    a2 = a2.stateNode;
    return "function" === typeof a2.shouldComponentUpdate
      ? a2.shouldComponentUpdate(d3, f2, g2)
      : b2.prototype && b2.prototype.isPureReactComponent
        ? !Ie2(c2, d3) || !Ie2(e67, f2)
        : true;
  }
  function Gi2(a2, b2, c2) {
    var d3 = false,
      e67 = Vf2;
    var f2 = b2.contextType;
    "object" === typeof f2 && null !== f2
      ? (f2 = eh(f2))
      : ((e67 = Zf2(b2) ? Xf2 : H2.current),
        (d3 = b2.contextTypes),
        (f2 = (d3 = null !== d3 && void 0 !== d3) ? Yf2(a2, e67) : Vf2));
    b2 = new b2(c2, f2);
    a2.memoizedState = null !== b2.state && void 0 !== b2.state ? b2.state : null;
    b2.updater = Ei2;
    a2.stateNode = b2;
    b2._reactInternals = a2;
    d3 &&
      ((a2 = a2.stateNode),
      (a2.__reactInternalMemoizedUnmaskedChildContext = e67),
      (a2.__reactInternalMemoizedMaskedChildContext = f2));
    return b2;
  }
  function Hi2(a2, b2, c2, d3) {
    a2 = b2.state;
    "function" === typeof b2.componentWillReceiveProps && b2.componentWillReceiveProps(c2, d3);
    "function" === typeof b2.UNSAFE_componentWillReceiveProps && b2.UNSAFE_componentWillReceiveProps(c2, d3);
    b2.state !== a2 && Ei2.enqueueReplaceState(b2, b2.state, null);
  }
  function Ii2(a2, b2, c2, d3) {
    var e67 = a2.stateNode;
    e67.props = c2;
    e67.state = a2.memoizedState;
    e67.refs = {};
    kh2(a2);
    var f2 = b2.contextType;
    "object" === typeof f2 && null !== f2
      ? (e67.context = eh(f2))
      : ((f2 = Zf2(b2) ? Xf2 : H2.current), (e67.context = Yf2(a2, f2)));
    e67.state = a2.memoizedState;
    f2 = b2.getDerivedStateFromProps;
    "function" === typeof f2 && (Di2(a2, b2, f2, c2), (e67.state = a2.memoizedState));
    "function" === typeof b2.getDerivedStateFromProps ||
      "function" === typeof e67.getSnapshotBeforeUpdate ||
      ("function" !== typeof e67.UNSAFE_componentWillMount && "function" !== typeof e67.componentWillMount) ||
      ((b2 = e67.state),
      "function" === typeof e67.componentWillMount && e67.componentWillMount(),
      "function" === typeof e67.UNSAFE_componentWillMount && e67.UNSAFE_componentWillMount(),
      b2 !== e67.state && Ei2.enqueueReplaceState(e67, e67.state, null),
      qh(a2, c2, e67, d3),
      (e67.state = a2.memoizedState));
    "function" === typeof e67.componentDidMount && (a2.flags |= 4194308);
  }
  function Ji2(a2, b2) {
    try {
      var c2 = "",
        d3 = b2;
      do ((c2 += Pa2(d3)), (d3 = d3.return));
      while (d3);
      var e67 = c2;
    } catch (f2) {
      e67 = "\nError generating stack: " + f2.message + "\n" + f2.stack;
    }
    return { value: a2, source: b2, stack: e67, digest: null };
  }
  function Ki2(a2, b2, c2) {
    return { value: a2, source: null, stack: null != c2 ? c2 : null, digest: null != b2 ? b2 : null };
  }
  function Li2(a2, b2) {
    try {
      console.error(b2.value);
    } catch (c2) {
      setTimeout(function () {
        throw c2;
      });
    }
  }
  var Mi2 = "function" === typeof WeakMap ? WeakMap : Map;
  function Ni2(a2, b2, c2) {
    c2 = mh(-1, c2);
    c2.tag = 3;
    c2.payload = { element: null };
    var d3 = b2.value;
    c2.callback = function () {
      Oi2 || ((Oi2 = true), (Pi2 = d3));
      Li2(a2, b2);
    };
    return c2;
  }
  function Qi2(a2, b2, c2) {
    c2 = mh(-1, c2);
    c2.tag = 3;
    var d3 = a2.type.getDerivedStateFromError;
    if ("function" === typeof d3) {
      var e67 = b2.value;
      c2.payload = function () {
        return d3(e67);
      };
      c2.callback = function () {
        Li2(a2, b2);
      };
    }
    var f2 = a2.stateNode;
    null !== f2 &&
      "function" === typeof f2.componentDidCatch &&
      (c2.callback = function () {
        Li2(a2, b2);
        "function" !== typeof d3 && (null === Ri2 ? (Ri2 = /* @__PURE__ */ new Set([this])) : Ri2.add(this));
        var c3 = b2.stack;
        this.componentDidCatch(b2.value, { componentStack: null !== c3 ? c3 : "" });
      });
    return c2;
  }
  function Si2(a2, b2, c2) {
    var d3 = a2.pingCache;
    if (null === d3) {
      d3 = a2.pingCache = new Mi2();
      var e67 = /* @__PURE__ */ new Set();
      d3.set(b2, e67);
    } else ((e67 = d3.get(b2)), void 0 === e67 && ((e67 = /* @__PURE__ */ new Set()), d3.set(b2, e67)));
    e67.has(c2) || (e67.add(c2), (a2 = Ti2.bind(null, a2, b2, c2)), b2.then(a2, a2));
  }
  function Ui2(a2) {
    do {
      var b2;
      if ((b2 = 13 === a2.tag))
        ((b2 = a2.memoizedState), (b2 = null !== b2 ? (null !== b2.dehydrated ? true : false) : true));
      if (b2) return a2;
      a2 = a2.return;
    } while (null !== a2);
    return null;
  }
  function Vi2(a2, b2, c2, d3, e67) {
    if (0 === (a2.mode & 1))
      return (
        a2 === b2
          ? (a2.flags |= 65536)
          : ((a2.flags |= 128),
            (c2.flags |= 131072),
            (c2.flags &= -52805),
            1 === c2.tag && (null === c2.alternate ? (c2.tag = 17) : ((b2 = mh(-1, 1)), (b2.tag = 2), nh(c2, b2, 1))),
            (c2.lanes |= 1)),
        a2
      );
    a2.flags |= 65536;
    a2.lanes = e67;
    return a2;
  }
  var Wi2 = ua2.ReactCurrentOwner,
    dh = false;
  function Xi2(a2, b2, c2, d3) {
    b2.child = null === a2 ? Vg2(b2, null, c2, d3) : Ug2(b2, a2.child, c2, d3);
  }
  function Yi2(a2, b2, c2, d3, e67) {
    c2 = c2.render;
    var f2 = b2.ref;
    ch(b2, e67);
    d3 = Nh(a2, b2, c2, d3, f2, e67);
    c2 = Sh();
    if (null !== a2 && !dh)
      return ((b2.updateQueue = a2.updateQueue), (b2.flags &= -2053), (a2.lanes &= ~e67), Zi2(a2, b2, e67));
    I2 && c2 && vg(b2);
    b2.flags |= 1;
    Xi2(a2, b2, d3, e67);
    return b2.child;
  }
  function $i2(a2, b2, c2, d3, e67) {
    if (null === a2) {
      var f2 = c2.type;
      if (
        "function" === typeof f2 &&
        !aj(f2) &&
        void 0 === f2.defaultProps &&
        null === c2.compare &&
        void 0 === c2.defaultProps
      )
        return ((b2.tag = 15), (b2.type = f2), bj(a2, b2, f2, d3, e67));
      a2 = Rg2(c2.type, null, d3, b2, b2.mode, e67);
      a2.ref = b2.ref;
      a2.return = b2;
      return (b2.child = a2);
    }
    f2 = a2.child;
    if (0 === (a2.lanes & e67)) {
      var g2 = f2.memoizedProps;
      c2 = c2.compare;
      c2 = null !== c2 ? c2 : Ie2;
      if (c2(g2, d3) && a2.ref === b2.ref) return Zi2(a2, b2, e67);
    }
    b2.flags |= 1;
    a2 = Pg2(f2, d3);
    a2.ref = b2.ref;
    a2.return = b2;
    return (b2.child = a2);
  }
  function bj(a2, b2, c2, d3, e67) {
    if (null !== a2) {
      var f2 = a2.memoizedProps;
      if (Ie2(f2, d3) && a2.ref === b2.ref)
        if (((dh = false), (b2.pendingProps = d3 = f2), 0 !== (a2.lanes & e67)))
          0 !== (a2.flags & 131072) && (dh = true);
        else return ((b2.lanes = a2.lanes), Zi2(a2, b2, e67));
    }
    return cj(a2, b2, c2, d3, e67);
  }
  function dj(a2, b2, c2) {
    var d3 = b2.pendingProps,
      e67 = d3.children,
      f2 = null !== a2 ? a2.memoizedState : null;
    if ("hidden" === d3.mode)
      if (0 === (b2.mode & 1))
        ((b2.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }), G3(ej, fj), (fj |= c2));
      else {
        if (0 === (c2 & 1073741824))
          return (
            (a2 = null !== f2 ? f2.baseLanes | c2 : c2),
            (b2.lanes = b2.childLanes = 1073741824),
            (b2.memoizedState = { baseLanes: a2, cachePool: null, transitions: null }),
            (b2.updateQueue = null),
            G3(ej, fj),
            (fj |= a2),
            null
          );
        b2.memoizedState = { baseLanes: 0, cachePool: null, transitions: null };
        d3 = null !== f2 ? f2.baseLanes : c2;
        G3(ej, fj);
        fj |= d3;
      }
    else (null !== f2 ? ((d3 = f2.baseLanes | c2), (b2.memoizedState = null)) : (d3 = c2), G3(ej, fj), (fj |= d3));
    Xi2(a2, b2, e67, c2);
    return b2.child;
  }
  function gj(a2, b2) {
    var c2 = b2.ref;
    if ((null === a2 && null !== c2) || (null !== a2 && a2.ref !== c2)) ((b2.flags |= 512), (b2.flags |= 2097152));
  }
  function cj(a2, b2, c2, d3, e67) {
    var f2 = Zf2(c2) ? Xf2 : H2.current;
    f2 = Yf2(b2, f2);
    ch(b2, e67);
    c2 = Nh(a2, b2, c2, d3, f2, e67);
    d3 = Sh();
    if (null !== a2 && !dh)
      return ((b2.updateQueue = a2.updateQueue), (b2.flags &= -2053), (a2.lanes &= ~e67), Zi2(a2, b2, e67));
    I2 && d3 && vg(b2);
    b2.flags |= 1;
    Xi2(a2, b2, c2, e67);
    return b2.child;
  }
  function hj(a2, b2, c2, d3, e67) {
    if (Zf2(c2)) {
      var f2 = true;
      cg(b2);
    } else f2 = false;
    ch(b2, e67);
    if (null === b2.stateNode) (ij(a2, b2), Gi2(b2, c2, d3), Ii2(b2, c2, d3, e67), (d3 = true));
    else if (null === a2) {
      var g2 = b2.stateNode,
        h2 = b2.memoizedProps;
      g2.props = h2;
      var k3 = g2.context,
        l2 = c2.contextType;
      "object" === typeof l2 && null !== l2 ? (l2 = eh(l2)) : ((l2 = Zf2(c2) ? Xf2 : H2.current), (l2 = Yf2(b2, l2)));
      var m2 = c2.getDerivedStateFromProps,
        q3 = "function" === typeof m2 || "function" === typeof g2.getSnapshotBeforeUpdate;
      q3 ||
        ("function" !== typeof g2.UNSAFE_componentWillReceiveProps &&
          "function" !== typeof g2.componentWillReceiveProps) ||
        ((h2 !== d3 || k3 !== l2) && Hi2(b2, g2, d3, l2));
      jh = false;
      var r2 = b2.memoizedState;
      g2.state = r2;
      qh(b2, d3, g2, e67);
      k3 = b2.memoizedState;
      h2 !== d3 || r2 !== k3 || Wf2.current || jh
        ? ("function" === typeof m2 && (Di2(b2, c2, m2, d3), (k3 = b2.memoizedState)),
          (h2 = jh || Fi2(b2, c2, h2, d3, r2, k3, l2))
            ? (q3 ||
                ("function" !== typeof g2.UNSAFE_componentWillMount && "function" !== typeof g2.componentWillMount) ||
                ("function" === typeof g2.componentWillMount && g2.componentWillMount(),
                "function" === typeof g2.UNSAFE_componentWillMount && g2.UNSAFE_componentWillMount()),
              "function" === typeof g2.componentDidMount && (b2.flags |= 4194308))
            : ("function" === typeof g2.componentDidMount && (b2.flags |= 4194308),
              (b2.memoizedProps = d3),
              (b2.memoizedState = k3)),
          (g2.props = d3),
          (g2.state = k3),
          (g2.context = l2),
          (d3 = h2))
        : ("function" === typeof g2.componentDidMount && (b2.flags |= 4194308), (d3 = false));
    } else {
      g2 = b2.stateNode;
      lh(a2, b2);
      h2 = b2.memoizedProps;
      l2 = b2.type === b2.elementType ? h2 : Ci2(b2.type, h2);
      g2.props = l2;
      q3 = b2.pendingProps;
      r2 = g2.context;
      k3 = c2.contextType;
      "object" === typeof k3 && null !== k3 ? (k3 = eh(k3)) : ((k3 = Zf2(c2) ? Xf2 : H2.current), (k3 = Yf2(b2, k3)));
      var y2 = c2.getDerivedStateFromProps;
      (m2 = "function" === typeof y2 || "function" === typeof g2.getSnapshotBeforeUpdate) ||
        ("function" !== typeof g2.UNSAFE_componentWillReceiveProps &&
          "function" !== typeof g2.componentWillReceiveProps) ||
        ((h2 !== q3 || r2 !== k3) && Hi2(b2, g2, d3, k3));
      jh = false;
      r2 = b2.memoizedState;
      g2.state = r2;
      qh(b2, d3, g2, e67);
      var n2 = b2.memoizedState;
      h2 !== q3 || r2 !== n2 || Wf2.current || jh
        ? ("function" === typeof y2 && (Di2(b2, c2, y2, d3), (n2 = b2.memoizedState)),
          (l2 = jh || Fi2(b2, c2, l2, d3, r2, n2, k3) || false)
            ? (m2 ||
                ("function" !== typeof g2.UNSAFE_componentWillUpdate && "function" !== typeof g2.componentWillUpdate) ||
                ("function" === typeof g2.componentWillUpdate && g2.componentWillUpdate(d3, n2, k3),
                "function" === typeof g2.UNSAFE_componentWillUpdate && g2.UNSAFE_componentWillUpdate(d3, n2, k3)),
              "function" === typeof g2.componentDidUpdate && (b2.flags |= 4),
              "function" === typeof g2.getSnapshotBeforeUpdate && (b2.flags |= 1024))
            : ("function" !== typeof g2.componentDidUpdate ||
                (h2 === a2.memoizedProps && r2 === a2.memoizedState) ||
                (b2.flags |= 4),
              "function" !== typeof g2.getSnapshotBeforeUpdate ||
                (h2 === a2.memoizedProps && r2 === a2.memoizedState) ||
                (b2.flags |= 1024),
              (b2.memoizedProps = d3),
              (b2.memoizedState = n2)),
          (g2.props = d3),
          (g2.state = n2),
          (g2.context = k3),
          (d3 = l2))
        : ("function" !== typeof g2.componentDidUpdate ||
            (h2 === a2.memoizedProps && r2 === a2.memoizedState) ||
            (b2.flags |= 4),
          "function" !== typeof g2.getSnapshotBeforeUpdate ||
            (h2 === a2.memoizedProps && r2 === a2.memoizedState) ||
            (b2.flags |= 1024),
          (d3 = false));
    }
    return jj(a2, b2, c2, d3, f2, e67);
  }
  function jj(a2, b2, c2, d3, e67, f2) {
    gj(a2, b2);
    var g2 = 0 !== (b2.flags & 128);
    if (!d3 && !g2) return (e67 && dg(b2, c2, false), Zi2(a2, b2, f2));
    d3 = b2.stateNode;
    Wi2.current = b2;
    var h2 = g2 && "function" !== typeof c2.getDerivedStateFromError ? null : d3.render();
    b2.flags |= 1;
    null !== a2 && g2
      ? ((b2.child = Ug2(b2, a2.child, null, f2)), (b2.child = Ug2(b2, null, h2, f2)))
      : Xi2(a2, b2, h2, f2);
    b2.memoizedState = d3.state;
    e67 && dg(b2, c2, true);
    return b2.child;
  }
  function kj(a2) {
    var b2 = a2.stateNode;
    b2.pendingContext
      ? ag2(a2, b2.pendingContext, b2.pendingContext !== b2.context)
      : b2.context && ag2(a2, b2.context, false);
    yh(a2, b2.containerInfo);
  }
  function lj(a2, b2, c2, d3, e67) {
    Ig2();
    Jg2(e67);
    b2.flags |= 256;
    Xi2(a2, b2, c2, d3);
    return b2.child;
  }
  var mj = { dehydrated: null, treeContext: null, retryLane: 0 };
  function nj(a2) {
    return { baseLanes: a2, cachePool: null, transitions: null };
  }
  function oj(a2, b2, c2) {
    var d3 = b2.pendingProps,
      e67 = L2.current,
      f2 = false,
      g2 = 0 !== (b2.flags & 128),
      h2;
    (h2 = g2) || (h2 = null !== a2 && null === a2.memoizedState ? false : 0 !== (e67 & 2));
    if (h2) ((f2 = true), (b2.flags &= -129));
    else if (null === a2 || null !== a2.memoizedState) e67 |= 1;
    G3(L2, e67 & 1);
    if (null === a2) {
      Eg2(b2);
      a2 = b2.memoizedState;
      if (null !== a2 && ((a2 = a2.dehydrated), null !== a2))
        return (
          0 === (b2.mode & 1) ? (b2.lanes = 1) : "$!" === a2.data ? (b2.lanes = 8) : (b2.lanes = 1073741824),
          null
        );
      g2 = d3.children;
      a2 = d3.fallback;
      return f2
        ? ((d3 = b2.mode),
          (f2 = b2.child),
          (g2 = { mode: "hidden", children: g2 }),
          0 === (d3 & 1) && null !== f2 ? ((f2.childLanes = 0), (f2.pendingProps = g2)) : (f2 = pj(g2, d3, 0, null)),
          (a2 = Tg2(a2, d3, c2, null)),
          (f2.return = b2),
          (a2.return = b2),
          (f2.sibling = a2),
          (b2.child = f2),
          (b2.child.memoizedState = nj(c2)),
          (b2.memoizedState = mj),
          a2)
        : qj(b2, g2);
    }
    e67 = a2.memoizedState;
    if (null !== e67 && ((h2 = e67.dehydrated), null !== h2)) return rj(a2, b2, g2, d3, h2, e67, c2);
    if (f2) {
      f2 = d3.fallback;
      g2 = b2.mode;
      e67 = a2.child;
      h2 = e67.sibling;
      var k3 = { mode: "hidden", children: d3.children };
      0 === (g2 & 1) && b2.child !== e67
        ? ((d3 = b2.child), (d3.childLanes = 0), (d3.pendingProps = k3), (b2.deletions = null))
        : ((d3 = Pg2(e67, k3)), (d3.subtreeFlags = e67.subtreeFlags & 14680064));
      null !== h2 ? (f2 = Pg2(h2, f2)) : ((f2 = Tg2(f2, g2, c2, null)), (f2.flags |= 2));
      f2.return = b2;
      d3.return = b2;
      d3.sibling = f2;
      b2.child = d3;
      d3 = f2;
      f2 = b2.child;
      g2 = a2.child.memoizedState;
      g2 = null === g2 ? nj(c2) : { baseLanes: g2.baseLanes | c2, cachePool: null, transitions: g2.transitions };
      f2.memoizedState = g2;
      f2.childLanes = a2.childLanes & ~c2;
      b2.memoizedState = mj;
      return d3;
    }
    f2 = a2.child;
    a2 = f2.sibling;
    d3 = Pg2(f2, { mode: "visible", children: d3.children });
    0 === (b2.mode & 1) && (d3.lanes = c2);
    d3.return = b2;
    d3.sibling = null;
    null !== a2 && ((c2 = b2.deletions), null === c2 ? ((b2.deletions = [a2]), (b2.flags |= 16)) : c2.push(a2));
    b2.child = d3;
    b2.memoizedState = null;
    return d3;
  }
  function qj(a2, b2) {
    b2 = pj({ mode: "visible", children: b2 }, a2.mode, 0, null);
    b2.return = a2;
    return (a2.child = b2);
  }
  function sj(a2, b2, c2, d3) {
    null !== d3 && Jg2(d3);
    Ug2(b2, a2.child, null, c2);
    a2 = qj(b2, b2.pendingProps.children);
    a2.flags |= 2;
    b2.memoizedState = null;
    return a2;
  }
  function rj(a2, b2, c2, d3, e67, f2, g2) {
    if (c2) {
      if (b2.flags & 256) return ((b2.flags &= -257), (d3 = Ki2(Error(p2(422)))), sj(a2, b2, g2, d3));
      if (null !== b2.memoizedState) return ((b2.child = a2.child), (b2.flags |= 128), null);
      f2 = d3.fallback;
      e67 = b2.mode;
      d3 = pj({ mode: "visible", children: d3.children }, e67, 0, null);
      f2 = Tg2(f2, e67, g2, null);
      f2.flags |= 2;
      d3.return = b2;
      f2.return = b2;
      d3.sibling = f2;
      b2.child = d3;
      0 !== (b2.mode & 1) && Ug2(b2, a2.child, null, g2);
      b2.child.memoizedState = nj(g2);
      b2.memoizedState = mj;
      return f2;
    }
    if (0 === (b2.mode & 1)) return sj(a2, b2, g2, null);
    if ("$!" === e67.data) {
      d3 = e67.nextSibling && e67.nextSibling.dataset;
      if (d3) var h2 = d3.dgst;
      d3 = h2;
      f2 = Error(p2(419));
      d3 = Ki2(f2, d3, void 0);
      return sj(a2, b2, g2, d3);
    }
    h2 = 0 !== (g2 & a2.childLanes);
    if (dh || h2) {
      d3 = Q2;
      if (null !== d3) {
        switch (g2 & -g2) {
          case 4:
            e67 = 2;
            break;
          case 16:
            e67 = 8;
            break;
          case 64:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
          case 67108864:
            e67 = 32;
            break;
          case 536870912:
            e67 = 268435456;
            break;
          default:
            e67 = 0;
        }
        e67 = 0 !== (e67 & (d3.suspendedLanes | g2)) ? 0 : e67;
        0 !== e67 && e67 !== f2.retryLane && ((f2.retryLane = e67), ih(a2, e67), gi2(d3, a2, e67, -1));
      }
      tj();
      d3 = Ki2(Error(p2(421)));
      return sj(a2, b2, g2, d3);
    }
    if ("$?" === e67.data)
      return ((b2.flags |= 128), (b2.child = a2.child), (b2 = uj.bind(null, a2)), (e67._reactRetry = b2), null);
    a2 = f2.treeContext;
    yg = Lf2(e67.nextSibling);
    xg = b2;
    I2 = true;
    zg2 = null;
    null !== a2 && ((og[pg++] = rg), (og[pg++] = sg), (og[pg++] = qg2), (rg = a2.id), (sg = a2.overflow), (qg2 = b2));
    b2 = qj(b2, d3.children);
    b2.flags |= 4096;
    return b2;
  }
  function vj(a2, b2, c2) {
    a2.lanes |= b2;
    var d3 = a2.alternate;
    null !== d3 && (d3.lanes |= b2);
    bh(a2.return, b2, c2);
  }
  function wj(a2, b2, c2, d3, e67) {
    var f2 = a2.memoizedState;
    null === f2
      ? (a2.memoizedState = {
          isBackwards: b2,
          rendering: null,
          renderingStartTime: 0,
          last: d3,
          tail: c2,
          tailMode: e67,
        })
      : ((f2.isBackwards = b2),
        (f2.rendering = null),
        (f2.renderingStartTime = 0),
        (f2.last = d3),
        (f2.tail = c2),
        (f2.tailMode = e67));
  }
  function xj(a2, b2, c2) {
    var d3 = b2.pendingProps,
      e67 = d3.revealOrder,
      f2 = d3.tail;
    Xi2(a2, b2, d3.children, c2);
    d3 = L2.current;
    if (0 !== (d3 & 2)) ((d3 = (d3 & 1) | 2), (b2.flags |= 128));
    else {
      if (null !== a2 && 0 !== (a2.flags & 128))
        a: for (a2 = b2.child; null !== a2; ) {
          if (13 === a2.tag) null !== a2.memoizedState && vj(a2, c2, b2);
          else if (19 === a2.tag) vj(a2, c2, b2);
          else if (null !== a2.child) {
            a2.child.return = a2;
            a2 = a2.child;
            continue;
          }
          if (a2 === b2) break a;
          for (; null === a2.sibling; ) {
            if (null === a2.return || a2.return === b2) break a;
            a2 = a2.return;
          }
          a2.sibling.return = a2.return;
          a2 = a2.sibling;
        }
      d3 &= 1;
    }
    G3(L2, d3);
    if (0 === (b2.mode & 1)) b2.memoizedState = null;
    else
      switch (e67) {
        case "forwards":
          c2 = b2.child;
          for (e67 = null; null !== c2; )
            ((a2 = c2.alternate), null !== a2 && null === Ch(a2) && (e67 = c2), (c2 = c2.sibling));
          c2 = e67;
          null === c2 ? ((e67 = b2.child), (b2.child = null)) : ((e67 = c2.sibling), (c2.sibling = null));
          wj(b2, false, e67, c2, f2);
          break;
        case "backwards":
          c2 = null;
          e67 = b2.child;
          for (b2.child = null; null !== e67; ) {
            a2 = e67.alternate;
            if (null !== a2 && null === Ch(a2)) {
              b2.child = e67;
              break;
            }
            a2 = e67.sibling;
            e67.sibling = c2;
            c2 = e67;
            e67 = a2;
          }
          wj(b2, true, c2, null, f2);
          break;
        case "together":
          wj(b2, false, null, null, void 0);
          break;
        default:
          b2.memoizedState = null;
      }
    return b2.child;
  }
  function ij(a2, b2) {
    0 === (b2.mode & 1) && null !== a2 && ((a2.alternate = null), (b2.alternate = null), (b2.flags |= 2));
  }
  function Zi2(a2, b2, c2) {
    null !== a2 && (b2.dependencies = a2.dependencies);
    rh |= b2.lanes;
    if (0 === (c2 & b2.childLanes)) return null;
    if (null !== a2 && b2.child !== a2.child) throw Error(p2(153));
    if (null !== b2.child) {
      a2 = b2.child;
      c2 = Pg2(a2, a2.pendingProps);
      b2.child = c2;
      for (c2.return = b2; null !== a2.sibling; )
        ((a2 = a2.sibling), (c2 = c2.sibling = Pg2(a2, a2.pendingProps)), (c2.return = b2));
      c2.sibling = null;
    }
    return b2.child;
  }
  function yj(a2, b2, c2) {
    switch (b2.tag) {
      case 3:
        kj(b2);
        Ig2();
        break;
      case 5:
        Ah(b2);
        break;
      case 1:
        Zf2(b2.type) && cg(b2);
        break;
      case 4:
        yh(b2, b2.stateNode.containerInfo);
        break;
      case 10:
        var d3 = b2.type._context,
          e67 = b2.memoizedProps.value;
        G3(Wg2, d3._currentValue);
        d3._currentValue = e67;
        break;
      case 13:
        d3 = b2.memoizedState;
        if (null !== d3) {
          if (null !== d3.dehydrated) return (G3(L2, L2.current & 1), (b2.flags |= 128), null);
          if (0 !== (c2 & b2.child.childLanes)) return oj(a2, b2, c2);
          G3(L2, L2.current & 1);
          a2 = Zi2(a2, b2, c2);
          return null !== a2 ? a2.sibling : null;
        }
        G3(L2, L2.current & 1);
        break;
      case 19:
        d3 = 0 !== (c2 & b2.childLanes);
        if (0 !== (a2.flags & 128)) {
          if (d3) return xj(a2, b2, c2);
          b2.flags |= 128;
        }
        e67 = b2.memoizedState;
        null !== e67 && ((e67.rendering = null), (e67.tail = null), (e67.lastEffect = null));
        G3(L2, L2.current);
        if (d3) break;
        else return null;
      case 22:
      case 23:
        return ((b2.lanes = 0), dj(a2, b2, c2));
    }
    return Zi2(a2, b2, c2);
  }
  var zj, Aj, Bj, Cj;
  zj = function (a2, b2) {
    for (var c2 = b2.child; null !== c2; ) {
      if (5 === c2.tag || 6 === c2.tag) a2.appendChild(c2.stateNode);
      else if (4 !== c2.tag && null !== c2.child) {
        c2.child.return = c2;
        c2 = c2.child;
        continue;
      }
      if (c2 === b2) break;
      for (; null === c2.sibling; ) {
        if (null === c2.return || c2.return === b2) return;
        c2 = c2.return;
      }
      c2.sibling.return = c2.return;
      c2 = c2.sibling;
    }
  };
  Aj = function () {};
  Bj = function (a2, b2, c2, d3) {
    var e67 = a2.memoizedProps;
    if (e67 !== d3) {
      a2 = b2.stateNode;
      xh(uh.current);
      var f2 = null;
      switch (c2) {
        case "input":
          e67 = Ya2(a2, e67);
          d3 = Ya2(a2, d3);
          f2 = [];
          break;
        case "select":
          e67 = A2({}, e67, { value: void 0 });
          d3 = A2({}, d3, { value: void 0 });
          f2 = [];
          break;
        case "textarea":
          e67 = gb2(a2, e67);
          d3 = gb2(a2, d3);
          f2 = [];
          break;
        default:
          "function" !== typeof e67.onClick && "function" === typeof d3.onClick && (a2.onclick = Bf2);
      }
      ub2(c2, d3);
      var g2;
      c2 = null;
      for (l2 in e67)
        if (!d3.hasOwnProperty(l2) && e67.hasOwnProperty(l2) && null != e67[l2])
          if ("style" === l2) {
            var h2 = e67[l2];
            for (g2 in h2) h2.hasOwnProperty(g2) && (c2 || (c2 = {}), (c2[g2] = ""));
          } else
            "dangerouslySetInnerHTML" !== l2 &&
              "children" !== l2 &&
              "suppressContentEditableWarning" !== l2 &&
              "suppressHydrationWarning" !== l2 &&
              "autoFocus" !== l2 &&
              (ea2.hasOwnProperty(l2) ? f2 || (f2 = []) : (f2 = f2 || []).push(l2, null));
      for (l2 in d3) {
        var k3 = d3[l2];
        h2 = null != e67 ? e67[l2] : void 0;
        if (d3.hasOwnProperty(l2) && k3 !== h2 && (null != k3 || null != h2))
          if ("style" === l2)
            if (h2) {
              for (g2 in h2)
                !h2.hasOwnProperty(g2) || (k3 && k3.hasOwnProperty(g2)) || (c2 || (c2 = {}), (c2[g2] = ""));
              for (g2 in k3) k3.hasOwnProperty(g2) && h2[g2] !== k3[g2] && (c2 || (c2 = {}), (c2[g2] = k3[g2]));
            } else (c2 || (f2 || (f2 = []), f2.push(l2, c2)), (c2 = k3));
          else
            "dangerouslySetInnerHTML" === l2
              ? ((k3 = k3 ? k3.__html : void 0),
                (h2 = h2 ? h2.__html : void 0),
                null != k3 && h2 !== k3 && (f2 = f2 || []).push(l2, k3))
              : "children" === l2
                ? ("string" !== typeof k3 && "number" !== typeof k3) || (f2 = f2 || []).push(l2, "" + k3)
                : "suppressContentEditableWarning" !== l2 &&
                  "suppressHydrationWarning" !== l2 &&
                  (ea2.hasOwnProperty(l2)
                    ? (null != k3 && "onScroll" === l2 && D2("scroll", a2), f2 || h2 === k3 || (f2 = []))
                    : (f2 = f2 || []).push(l2, k3));
      }
      c2 && (f2 = f2 || []).push("style", c2);
      var l2 = f2;
      if ((b2.updateQueue = l2)) b2.flags |= 4;
    }
  };
  Cj = function (a2, b2, c2, d3) {
    c2 !== d3 && (b2.flags |= 4);
  };
  function Dj(a2, b2) {
    if (!I2)
      switch (a2.tailMode) {
        case "hidden":
          b2 = a2.tail;
          for (var c2 = null; null !== b2; ) (null !== b2.alternate && (c2 = b2), (b2 = b2.sibling));
          null === c2 ? (a2.tail = null) : (c2.sibling = null);
          break;
        case "collapsed":
          c2 = a2.tail;
          for (var d3 = null; null !== c2; ) (null !== c2.alternate && (d3 = c2), (c2 = c2.sibling));
          null === d3 ? (b2 || null === a2.tail ? (a2.tail = null) : (a2.tail.sibling = null)) : (d3.sibling = null);
      }
  }
  function S2(a2) {
    var b2 = null !== a2.alternate && a2.alternate.child === a2.child,
      c2 = 0,
      d3 = 0;
    if (b2)
      for (var e67 = a2.child; null !== e67; )
        ((c2 |= e67.lanes | e67.childLanes),
          (d3 |= e67.subtreeFlags & 14680064),
          (d3 |= e67.flags & 14680064),
          (e67.return = a2),
          (e67 = e67.sibling));
    else
      for (e67 = a2.child; null !== e67; )
        ((c2 |= e67.lanes | e67.childLanes),
          (d3 |= e67.subtreeFlags),
          (d3 |= e67.flags),
          (e67.return = a2),
          (e67 = e67.sibling));
    a2.subtreeFlags |= d3;
    a2.childLanes = c2;
    return b2;
  }
  function Ej(a2, b2, c2) {
    var d3 = b2.pendingProps;
    wg2(b2);
    switch (b2.tag) {
      case 2:
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return (S2(b2), null);
      case 1:
        return (Zf2(b2.type) && $f2(), S2(b2), null);
      case 3:
        d3 = b2.stateNode;
        zh();
        E2(Wf2);
        E2(H2);
        Eh();
        d3.pendingContext && ((d3.context = d3.pendingContext), (d3.pendingContext = null));
        if (null === a2 || null === a2.child)
          Gg2(b2)
            ? (b2.flags |= 4)
            : null === a2 ||
              (a2.memoizedState.isDehydrated && 0 === (b2.flags & 256)) ||
              ((b2.flags |= 1024), null !== zg2 && (Fj(zg2), (zg2 = null)));
        Aj(a2, b2);
        S2(b2);
        return null;
      case 5:
        Bh(b2);
        var e67 = xh(wh.current);
        c2 = b2.type;
        if (null !== a2 && null != b2.stateNode)
          (Bj(a2, b2, c2, d3, e67), a2.ref !== b2.ref && ((b2.flags |= 512), (b2.flags |= 2097152)));
        else {
          if (!d3) {
            if (null === b2.stateNode) throw Error(p2(166));
            S2(b2);
            return null;
          }
          a2 = xh(uh.current);
          if (Gg2(b2)) {
            d3 = b2.stateNode;
            c2 = b2.type;
            var f2 = b2.memoizedProps;
            d3[Of2] = b2;
            d3[Pf2] = f2;
            a2 = 0 !== (b2.mode & 1);
            switch (c2) {
              case "dialog":
                D2("cancel", d3);
                D2("close", d3);
                break;
              case "iframe":
              case "object":
              case "embed":
                D2("load", d3);
                break;
              case "video":
              case "audio":
                for (e67 = 0; e67 < lf2.length; e67++) D2(lf2[e67], d3);
                break;
              case "source":
                D2("error", d3);
                break;
              case "img":
              case "image":
              case "link":
                D2("error", d3);
                D2("load", d3);
                break;
              case "details":
                D2("toggle", d3);
                break;
              case "input":
                Za2(d3, f2);
                D2("invalid", d3);
                break;
              case "select":
                d3._wrapperState = { wasMultiple: !!f2.multiple };
                D2("invalid", d3);
                break;
              case "textarea":
                (hb2(d3, f2), D2("invalid", d3));
            }
            ub2(c2, f2);
            e67 = null;
            for (var g2 in f2)
              if (f2.hasOwnProperty(g2)) {
                var h2 = f2[g2];
                "children" === g2
                  ? "string" === typeof h2
                    ? d3.textContent !== h2 &&
                      (true !== f2.suppressHydrationWarning && Af2(d3.textContent, h2, a2), (e67 = ["children", h2]))
                    : "number" === typeof h2 &&
                      d3.textContent !== "" + h2 &&
                      (true !== f2.suppressHydrationWarning && Af2(d3.textContent, h2, a2),
                      (e67 = ["children", "" + h2]))
                  : ea2.hasOwnProperty(g2) && null != h2 && "onScroll" === g2 && D2("scroll", d3);
              }
            switch (c2) {
              case "input":
                Va2(d3);
                db2(d3, f2, true);
                break;
              case "textarea":
                Va2(d3);
                jb2(d3);
                break;
              case "select":
              case "option":
                break;
              default:
                "function" === typeof f2.onClick && (d3.onclick = Bf2);
            }
            d3 = e67;
            b2.updateQueue = d3;
            null !== d3 && (b2.flags |= 4);
          } else {
            g2 = 9 === e67.nodeType ? e67 : e67.ownerDocument;
            "http://www.w3.org/1999/xhtml" === a2 && (a2 = kb2(c2));
            "http://www.w3.org/1999/xhtml" === a2
              ? "script" === c2
                ? ((a2 = g2.createElement("div")),
                  (a2.innerHTML = "<script><\/script>"),
                  (a2 = a2.removeChild(a2.firstChild)))
                : "string" === typeof d3.is
                  ? (a2 = g2.createElement(c2, { is: d3.is }))
                  : ((a2 = g2.createElement(c2)),
                    "select" === c2 && ((g2 = a2), d3.multiple ? (g2.multiple = true) : d3.size && (g2.size = d3.size)))
              : (a2 = g2.createElementNS(a2, c2));
            a2[Of2] = b2;
            a2[Pf2] = d3;
            zj(a2, b2, false, false);
            b2.stateNode = a2;
            a: {
              g2 = vb2(c2, d3);
              switch (c2) {
                case "dialog":
                  D2("cancel", a2);
                  D2("close", a2);
                  e67 = d3;
                  break;
                case "iframe":
                case "object":
                case "embed":
                  D2("load", a2);
                  e67 = d3;
                  break;
                case "video":
                case "audio":
                  for (e67 = 0; e67 < lf2.length; e67++) D2(lf2[e67], a2);
                  e67 = d3;
                  break;
                case "source":
                  D2("error", a2);
                  e67 = d3;
                  break;
                case "img":
                case "image":
                case "link":
                  D2("error", a2);
                  D2("load", a2);
                  e67 = d3;
                  break;
                case "details":
                  D2("toggle", a2);
                  e67 = d3;
                  break;
                case "input":
                  Za2(a2, d3);
                  e67 = Ya2(a2, d3);
                  D2("invalid", a2);
                  break;
                case "option":
                  e67 = d3;
                  break;
                case "select":
                  a2._wrapperState = { wasMultiple: !!d3.multiple };
                  e67 = A2({}, d3, { value: void 0 });
                  D2("invalid", a2);
                  break;
                case "textarea":
                  hb2(a2, d3);
                  e67 = gb2(a2, d3);
                  D2("invalid", a2);
                  break;
                default:
                  e67 = d3;
              }
              ub2(c2, e67);
              h2 = e67;
              for (f2 in h2)
                if (h2.hasOwnProperty(f2)) {
                  var k3 = h2[f2];
                  "style" === f2
                    ? sb2(a2, k3)
                    : "dangerouslySetInnerHTML" === f2
                      ? ((k3 = k3 ? k3.__html : void 0), null != k3 && nb2(a2, k3))
                      : "children" === f2
                        ? "string" === typeof k3
                          ? ("textarea" !== c2 || "" !== k3) && ob2(a2, k3)
                          : "number" === typeof k3 && ob2(a2, "" + k3)
                        : "suppressContentEditableWarning" !== f2 &&
                          "suppressHydrationWarning" !== f2 &&
                          "autoFocus" !== f2 &&
                          (ea2.hasOwnProperty(f2)
                            ? null != k3 && "onScroll" === f2 && D2("scroll", a2)
                            : null != k3 && ta2(a2, f2, k3, g2));
                }
              switch (c2) {
                case "input":
                  Va2(a2);
                  db2(a2, d3, false);
                  break;
                case "textarea":
                  Va2(a2);
                  jb2(a2);
                  break;
                case "option":
                  null != d3.value && a2.setAttribute("value", "" + Sa2(d3.value));
                  break;
                case "select":
                  a2.multiple = !!d3.multiple;
                  f2 = d3.value;
                  null != f2
                    ? fb2(a2, !!d3.multiple, f2, false)
                    : null != d3.defaultValue && fb2(a2, !!d3.multiple, d3.defaultValue, true);
                  break;
                default:
                  "function" === typeof e67.onClick && (a2.onclick = Bf2);
              }
              switch (c2) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  d3 = !!d3.autoFocus;
                  break a;
                case "img":
                  d3 = true;
                  break a;
                default:
                  d3 = false;
              }
            }
            d3 && (b2.flags |= 4);
          }
          null !== b2.ref && ((b2.flags |= 512), (b2.flags |= 2097152));
        }
        S2(b2);
        return null;
      case 6:
        if (a2 && null != b2.stateNode) Cj(a2, b2, a2.memoizedProps, d3);
        else {
          if ("string" !== typeof d3 && null === b2.stateNode) throw Error(p2(166));
          c2 = xh(wh.current);
          xh(uh.current);
          if (Gg2(b2)) {
            d3 = b2.stateNode;
            c2 = b2.memoizedProps;
            d3[Of2] = b2;
            if ((f2 = d3.nodeValue !== c2)) {
              if (((a2 = xg), null !== a2))
                switch (a2.tag) {
                  case 3:
                    Af2(d3.nodeValue, c2, 0 !== (a2.mode & 1));
                    break;
                  case 5:
                    true !== a2.memoizedProps.suppressHydrationWarning && Af2(d3.nodeValue, c2, 0 !== (a2.mode & 1));
                }
            }
            f2 && (b2.flags |= 4);
          } else
            ((d3 = (9 === c2.nodeType ? c2 : c2.ownerDocument).createTextNode(d3)),
              (d3[Of2] = b2),
              (b2.stateNode = d3));
        }
        S2(b2);
        return null;
      case 13:
        E2(L2);
        d3 = b2.memoizedState;
        if (null === a2 || (null !== a2.memoizedState && null !== a2.memoizedState.dehydrated)) {
          if (I2 && null !== yg && 0 !== (b2.mode & 1) && 0 === (b2.flags & 128))
            (Hg2(), Ig2(), (b2.flags |= 98560), (f2 = false));
          else if (((f2 = Gg2(b2)), null !== d3 && null !== d3.dehydrated)) {
            if (null === a2) {
              if (!f2) throw Error(p2(318));
              f2 = b2.memoizedState;
              f2 = null !== f2 ? f2.dehydrated : null;
              if (!f2) throw Error(p2(317));
              f2[Of2] = b2;
            } else (Ig2(), 0 === (b2.flags & 128) && (b2.memoizedState = null), (b2.flags |= 4));
            S2(b2);
            f2 = false;
          } else (null !== zg2 && (Fj(zg2), (zg2 = null)), (f2 = true));
          if (!f2) return b2.flags & 65536 ? b2 : null;
        }
        if (0 !== (b2.flags & 128)) return ((b2.lanes = c2), b2);
        d3 = null !== d3;
        d3 !== (null !== a2 && null !== a2.memoizedState) &&
          d3 &&
          ((b2.child.flags |= 8192),
          0 !== (b2.mode & 1) && (null === a2 || 0 !== (L2.current & 1) ? 0 === T2 && (T2 = 3) : tj()));
        null !== b2.updateQueue && (b2.flags |= 4);
        S2(b2);
        return null;
      case 4:
        return (zh(), Aj(a2, b2), null === a2 && sf2(b2.stateNode.containerInfo), S2(b2), null);
      case 10:
        return (ah(b2.type._context), S2(b2), null);
      case 17:
        return (Zf2(b2.type) && $f2(), S2(b2), null);
      case 19:
        E2(L2);
        f2 = b2.memoizedState;
        if (null === f2) return (S2(b2), null);
        d3 = 0 !== (b2.flags & 128);
        g2 = f2.rendering;
        if (null === g2)
          if (d3) Dj(f2, false);
          else {
            if (0 !== T2 || (null !== a2 && 0 !== (a2.flags & 128)))
              for (a2 = b2.child; null !== a2; ) {
                g2 = Ch(a2);
                if (null !== g2) {
                  b2.flags |= 128;
                  Dj(f2, false);
                  d3 = g2.updateQueue;
                  null !== d3 && ((b2.updateQueue = d3), (b2.flags |= 4));
                  b2.subtreeFlags = 0;
                  d3 = c2;
                  for (c2 = b2.child; null !== c2; )
                    ((f2 = c2),
                      (a2 = d3),
                      (f2.flags &= 14680066),
                      (g2 = f2.alternate),
                      null === g2
                        ? ((f2.childLanes = 0),
                          (f2.lanes = a2),
                          (f2.child = null),
                          (f2.subtreeFlags = 0),
                          (f2.memoizedProps = null),
                          (f2.memoizedState = null),
                          (f2.updateQueue = null),
                          (f2.dependencies = null),
                          (f2.stateNode = null))
                        : ((f2.childLanes = g2.childLanes),
                          (f2.lanes = g2.lanes),
                          (f2.child = g2.child),
                          (f2.subtreeFlags = 0),
                          (f2.deletions = null),
                          (f2.memoizedProps = g2.memoizedProps),
                          (f2.memoizedState = g2.memoizedState),
                          (f2.updateQueue = g2.updateQueue),
                          (f2.type = g2.type),
                          (a2 = g2.dependencies),
                          (f2.dependencies = null === a2 ? null : { lanes: a2.lanes, firstContext: a2.firstContext })),
                      (c2 = c2.sibling));
                  G3(L2, (L2.current & 1) | 2);
                  return b2.child;
                }
                a2 = a2.sibling;
              }
            null !== f2.tail && B2() > Gj && ((b2.flags |= 128), (d3 = true), Dj(f2, false), (b2.lanes = 4194304));
          }
        else {
          if (!d3)
            if (((a2 = Ch(g2)), null !== a2)) {
              if (
                ((b2.flags |= 128),
                (d3 = true),
                (c2 = a2.updateQueue),
                null !== c2 && ((b2.updateQueue = c2), (b2.flags |= 4)),
                Dj(f2, true),
                null === f2.tail && "hidden" === f2.tailMode && !g2.alternate && !I2)
              )
                return (S2(b2), null);
            } else
              2 * B2() - f2.renderingStartTime > Gj &&
                1073741824 !== c2 &&
                ((b2.flags |= 128), (d3 = true), Dj(f2, false), (b2.lanes = 4194304));
          f2.isBackwards
            ? ((g2.sibling = b2.child), (b2.child = g2))
            : ((c2 = f2.last), null !== c2 ? (c2.sibling = g2) : (b2.child = g2), (f2.last = g2));
        }
        if (null !== f2.tail)
          return (
            (b2 = f2.tail),
            (f2.rendering = b2),
            (f2.tail = b2.sibling),
            (f2.renderingStartTime = B2()),
            (b2.sibling = null),
            (c2 = L2.current),
            G3(L2, d3 ? (c2 & 1) | 2 : c2 & 1),
            b2
          );
        S2(b2);
        return null;
      case 22:
      case 23:
        return (
          Hj(),
          (d3 = null !== b2.memoizedState),
          null !== a2 && (null !== a2.memoizedState) !== d3 && (b2.flags |= 8192),
          d3 && 0 !== (b2.mode & 1)
            ? 0 !== (fj & 1073741824) && (S2(b2), b2.subtreeFlags & 6 && (b2.flags |= 8192))
            : S2(b2),
          null
        );
      case 24:
        return null;
      case 25:
        return null;
    }
    throw Error(p2(156, b2.tag));
  }
  function Ij(a2, b2) {
    wg2(b2);
    switch (b2.tag) {
      case 1:
        return (Zf2(b2.type) && $f2(), (a2 = b2.flags), a2 & 65536 ? ((b2.flags = (a2 & -65537) | 128), b2) : null);
      case 3:
        return (
          zh(),
          E2(Wf2),
          E2(H2),
          Eh(),
          (a2 = b2.flags),
          0 !== (a2 & 65536) && 0 === (a2 & 128) ? ((b2.flags = (a2 & -65537) | 128), b2) : null
        );
      case 5:
        return (Bh(b2), null);
      case 13:
        E2(L2);
        a2 = b2.memoizedState;
        if (null !== a2 && null !== a2.dehydrated) {
          if (null === b2.alternate) throw Error(p2(340));
          Ig2();
        }
        a2 = b2.flags;
        return a2 & 65536 ? ((b2.flags = (a2 & -65537) | 128), b2) : null;
      case 19:
        return (E2(L2), null);
      case 4:
        return (zh(), null);
      case 10:
        return (ah(b2.type._context), null);
      case 22:
      case 23:
        return (Hj(), null);
      case 24:
        return null;
      default:
        return null;
    }
  }
  var Jj = false,
    U2 = false,
    Kj = "function" === typeof WeakSet ? WeakSet : Set,
    V2 = null;
  function Lj(a2, b2) {
    var c2 = a2.ref;
    if (null !== c2)
      if ("function" === typeof c2)
        try {
          c2(null);
        } catch (d3) {
          W3(a2, b2, d3);
        }
      else c2.current = null;
  }
  function Mj(a2, b2, c2) {
    try {
      c2();
    } catch (d3) {
      W3(a2, b2, d3);
    }
  }
  var Nj = false;
  function Oj(a2, b2) {
    Cf2 = dd3;
    a2 = Me2();
    if (Ne2(a2)) {
      if ("selectionStart" in a2) var c2 = { start: a2.selectionStart, end: a2.selectionEnd };
      else
        a: {
          c2 = ((c2 = a2.ownerDocument) && c2.defaultView) || window;
          var d3 = c2.getSelection && c2.getSelection();
          if (d3 && 0 !== d3.rangeCount) {
            c2 = d3.anchorNode;
            var e67 = d3.anchorOffset,
              f2 = d3.focusNode;
            d3 = d3.focusOffset;
            try {
              (c2.nodeType, f2.nodeType);
            } catch (F2) {
              c2 = null;
              break a;
            }
            var g2 = 0,
              h2 = -1,
              k3 = -1,
              l2 = 0,
              m2 = 0,
              q3 = a2,
              r2 = null;
            b: for (;;) {
              for (var y2; ; ) {
                q3 !== c2 || (0 !== e67 && 3 !== q3.nodeType) || (h2 = g2 + e67);
                q3 !== f2 || (0 !== d3 && 3 !== q3.nodeType) || (k3 = g2 + d3);
                3 === q3.nodeType && (g2 += q3.nodeValue.length);
                if (null === (y2 = q3.firstChild)) break;
                r2 = q3;
                q3 = y2;
              }
              for (;;) {
                if (q3 === a2) break b;
                r2 === c2 && ++l2 === e67 && (h2 = g2);
                r2 === f2 && ++m2 === d3 && (k3 = g2);
                if (null !== (y2 = q3.nextSibling)) break;
                q3 = r2;
                r2 = q3.parentNode;
              }
              q3 = y2;
            }
            c2 = -1 === h2 || -1 === k3 ? null : { start: h2, end: k3 };
          } else c2 = null;
        }
      c2 = c2 || { start: 0, end: 0 };
    } else c2 = null;
    Df2 = { focusedElem: a2, selectionRange: c2 };
    dd3 = false;
    for (V2 = b2; null !== V2; )
      if (((b2 = V2), (a2 = b2.child), 0 !== (b2.subtreeFlags & 1028) && null !== a2)) ((a2.return = b2), (V2 = a2));
      else
        for (; null !== V2; ) {
          b2 = V2;
          try {
            var n2 = b2.alternate;
            if (0 !== (b2.flags & 1024))
              switch (b2.tag) {
                case 0:
                case 11:
                case 15:
                  break;
                case 1:
                  if (null !== n2) {
                    var t3 = n2.memoizedProps,
                      J2 = n2.memoizedState,
                      x2 = b2.stateNode,
                      w2 = x2.getSnapshotBeforeUpdate(b2.elementType === b2.type ? t3 : Ci2(b2.type, t3), J2);
                    x2.__reactInternalSnapshotBeforeUpdate = w2;
                  }
                  break;
                case 3:
                  var u2 = b2.stateNode.containerInfo;
                  1 === u2.nodeType
                    ? (u2.textContent = "")
                    : 9 === u2.nodeType && u2.documentElement && u2.removeChild(u2.documentElement);
                  break;
                case 5:
                case 6:
                case 4:
                case 17:
                  break;
                default:
                  throw Error(p2(163));
              }
          } catch (F2) {
            W3(b2, b2.return, F2);
          }
          a2 = b2.sibling;
          if (null !== a2) {
            a2.return = b2.return;
            V2 = a2;
            break;
          }
          V2 = b2.return;
        }
    n2 = Nj;
    Nj = false;
    return n2;
  }
  function Pj(a2, b2, c2) {
    var d3 = b2.updateQueue;
    d3 = null !== d3 ? d3.lastEffect : null;
    if (null !== d3) {
      var e67 = (d3 = d3.next);
      do {
        if ((e67.tag & a2) === a2) {
          var f2 = e67.destroy;
          e67.destroy = void 0;
          void 0 !== f2 && Mj(b2, c2, f2);
        }
        e67 = e67.next;
      } while (e67 !== d3);
    }
  }
  function Qj(a2, b2) {
    b2 = b2.updateQueue;
    b2 = null !== b2 ? b2.lastEffect : null;
    if (null !== b2) {
      var c2 = (b2 = b2.next);
      do {
        if ((c2.tag & a2) === a2) {
          var d3 = c2.create;
          c2.destroy = d3();
        }
        c2 = c2.next;
      } while (c2 !== b2);
    }
  }
  function Rj(a2) {
    var b2 = a2.ref;
    if (null !== b2) {
      var c2 = a2.stateNode;
      switch (a2.tag) {
        case 5:
          a2 = c2;
          break;
        default:
          a2 = c2;
      }
      "function" === typeof b2 ? b2(a2) : (b2.current = a2);
    }
  }
  function Sj(a2) {
    var b2 = a2.alternate;
    null !== b2 && ((a2.alternate = null), Sj(b2));
    a2.child = null;
    a2.deletions = null;
    a2.sibling = null;
    5 === a2.tag &&
      ((b2 = a2.stateNode),
      null !== b2 && (delete b2[Of2], delete b2[Pf2], delete b2[of2], delete b2[Qf2], delete b2[Rf2]));
    a2.stateNode = null;
    a2.return = null;
    a2.dependencies = null;
    a2.memoizedProps = null;
    a2.memoizedState = null;
    a2.pendingProps = null;
    a2.stateNode = null;
    a2.updateQueue = null;
  }
  function Tj(a2) {
    return 5 === a2.tag || 3 === a2.tag || 4 === a2.tag;
  }
  function Uj(a2) {
    a: for (;;) {
      for (; null === a2.sibling; ) {
        if (null === a2.return || Tj(a2.return)) return null;
        a2 = a2.return;
      }
      a2.sibling.return = a2.return;
      for (a2 = a2.sibling; 5 !== a2.tag && 6 !== a2.tag && 18 !== a2.tag; ) {
        if (a2.flags & 2) continue a;
        if (null === a2.child || 4 === a2.tag) continue a;
        else ((a2.child.return = a2), (a2 = a2.child));
      }
      if (!(a2.flags & 2)) return a2.stateNode;
    }
  }
  function Vj(a2, b2, c2) {
    var d3 = a2.tag;
    if (5 === d3 || 6 === d3)
      ((a2 = a2.stateNode),
        b2
          ? 8 === c2.nodeType
            ? c2.parentNode.insertBefore(a2, b2)
            : c2.insertBefore(a2, b2)
          : (8 === c2.nodeType ? ((b2 = c2.parentNode), b2.insertBefore(a2, c2)) : ((b2 = c2), b2.appendChild(a2)),
            (c2 = c2._reactRootContainer),
            (null !== c2 && void 0 !== c2) || null !== b2.onclick || (b2.onclick = Bf2)));
    else if (4 !== d3 && ((a2 = a2.child), null !== a2))
      for (Vj(a2, b2, c2), a2 = a2.sibling; null !== a2; ) (Vj(a2, b2, c2), (a2 = a2.sibling));
  }
  function Wj(a2, b2, c2) {
    var d3 = a2.tag;
    if (5 === d3 || 6 === d3) ((a2 = a2.stateNode), b2 ? c2.insertBefore(a2, b2) : c2.appendChild(a2));
    else if (4 !== d3 && ((a2 = a2.child), null !== a2))
      for (Wj(a2, b2, c2), a2 = a2.sibling; null !== a2; ) (Wj(a2, b2, c2), (a2 = a2.sibling));
  }
  var X3 = null,
    Xj = false;
  function Yj(a2, b2, c2) {
    for (c2 = c2.child; null !== c2; ) (Zj(a2, b2, c2), (c2 = c2.sibling));
  }
  function Zj(a2, b2, c2) {
    if (lc2 && "function" === typeof lc2.onCommitFiberUnmount)
      try {
        lc2.onCommitFiberUnmount(kc2, c2);
      } catch (h2) {}
    switch (c2.tag) {
      case 5:
        U2 || Lj(c2, b2);
      case 6:
        var d3 = X3,
          e67 = Xj;
        X3 = null;
        Yj(a2, b2, c2);
        X3 = d3;
        Xj = e67;
        null !== X3 &&
          (Xj
            ? ((a2 = X3), (c2 = c2.stateNode), 8 === a2.nodeType ? a2.parentNode.removeChild(c2) : a2.removeChild(c2))
            : X3.removeChild(c2.stateNode));
        break;
      case 18:
        null !== X3 &&
          (Xj
            ? ((a2 = X3),
              (c2 = c2.stateNode),
              8 === a2.nodeType ? Kf2(a2.parentNode, c2) : 1 === a2.nodeType && Kf2(a2, c2),
              bd2(a2))
            : Kf2(X3, c2.stateNode));
        break;
      case 4:
        d3 = X3;
        e67 = Xj;
        X3 = c2.stateNode.containerInfo;
        Xj = true;
        Yj(a2, b2, c2);
        X3 = d3;
        Xj = e67;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        if (!U2 && ((d3 = c2.updateQueue), null !== d3 && ((d3 = d3.lastEffect), null !== d3))) {
          e67 = d3 = d3.next;
          do {
            var f2 = e67,
              g2 = f2.destroy;
            f2 = f2.tag;
            void 0 !== g2 && (0 !== (f2 & 2) ? Mj(c2, b2, g2) : 0 !== (f2 & 4) && Mj(c2, b2, g2));
            e67 = e67.next;
          } while (e67 !== d3);
        }
        Yj(a2, b2, c2);
        break;
      case 1:
        if (!U2 && (Lj(c2, b2), (d3 = c2.stateNode), "function" === typeof d3.componentWillUnmount))
          try {
            ((d3.props = c2.memoizedProps), (d3.state = c2.memoizedState), d3.componentWillUnmount());
          } catch (h2) {
            W3(c2, b2, h2);
          }
        Yj(a2, b2, c2);
        break;
      case 21:
        Yj(a2, b2, c2);
        break;
      case 22:
        c2.mode & 1 ? ((U2 = (d3 = U2) || null !== c2.memoizedState), Yj(a2, b2, c2), (U2 = d3)) : Yj(a2, b2, c2);
        break;
      default:
        Yj(a2, b2, c2);
    }
  }
  function ak(a2) {
    var b2 = a2.updateQueue;
    if (null !== b2) {
      a2.updateQueue = null;
      var c2 = a2.stateNode;
      null === c2 && (c2 = a2.stateNode = new Kj());
      b2.forEach(function (b3) {
        var d3 = bk.bind(null, a2, b3);
        c2.has(b3) || (c2.add(b3), b3.then(d3, d3));
      });
    }
  }
  function ck(a2, b2) {
    var c2 = b2.deletions;
    if (null !== c2)
      for (var d3 = 0; d3 < c2.length; d3++) {
        var e67 = c2[d3];
        try {
          var f2 = a2,
            g2 = b2,
            h2 = g2;
          a: for (; null !== h2; ) {
            switch (h2.tag) {
              case 5:
                X3 = h2.stateNode;
                Xj = false;
                break a;
              case 3:
                X3 = h2.stateNode.containerInfo;
                Xj = true;
                break a;
              case 4:
                X3 = h2.stateNode.containerInfo;
                Xj = true;
                break a;
            }
            h2 = h2.return;
          }
          if (null === X3) throw Error(p2(160));
          Zj(f2, g2, e67);
          X3 = null;
          Xj = false;
          var k3 = e67.alternate;
          null !== k3 && (k3.return = null);
          e67.return = null;
        } catch (l2) {
          W3(e67, b2, l2);
        }
      }
    if (b2.subtreeFlags & 12854) for (b2 = b2.child; null !== b2; ) (dk(b2, a2), (b2 = b2.sibling));
  }
  function dk(a2, b2) {
    var c2 = a2.alternate,
      d3 = a2.flags;
    switch (a2.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        ck(b2, a2);
        ek(a2);
        if (d3 & 4) {
          try {
            (Pj(3, a2, a2.return), Qj(3, a2));
          } catch (t3) {
            W3(a2, a2.return, t3);
          }
          try {
            Pj(5, a2, a2.return);
          } catch (t3) {
            W3(a2, a2.return, t3);
          }
        }
        break;
      case 1:
        ck(b2, a2);
        ek(a2);
        d3 & 512 && null !== c2 && Lj(c2, c2.return);
        break;
      case 5:
        ck(b2, a2);
        ek(a2);
        d3 & 512 && null !== c2 && Lj(c2, c2.return);
        if (a2.flags & 32) {
          var e67 = a2.stateNode;
          try {
            ob2(e67, "");
          } catch (t3) {
            W3(a2, a2.return, t3);
          }
        }
        if (d3 & 4 && ((e67 = a2.stateNode), null != e67)) {
          var f2 = a2.memoizedProps,
            g2 = null !== c2 ? c2.memoizedProps : f2,
            h2 = a2.type,
            k3 = a2.updateQueue;
          a2.updateQueue = null;
          if (null !== k3)
            try {
              "input" === h2 && "radio" === f2.type && null != f2.name && ab2(e67, f2);
              vb2(h2, g2);
              var l2 = vb2(h2, f2);
              for (g2 = 0; g2 < k3.length; g2 += 2) {
                var m2 = k3[g2],
                  q3 = k3[g2 + 1];
                "style" === m2
                  ? sb2(e67, q3)
                  : "dangerouslySetInnerHTML" === m2
                    ? nb2(e67, q3)
                    : "children" === m2
                      ? ob2(e67, q3)
                      : ta2(e67, m2, q3, l2);
              }
              switch (h2) {
                case "input":
                  bb2(e67, f2);
                  break;
                case "textarea":
                  ib2(e67, f2);
                  break;
                case "select":
                  var r2 = e67._wrapperState.wasMultiple;
                  e67._wrapperState.wasMultiple = !!f2.multiple;
                  var y2 = f2.value;
                  null != y2
                    ? fb2(e67, !!f2.multiple, y2, false)
                    : r2 !== !!f2.multiple &&
                      (null != f2.defaultValue
                        ? fb2(e67, !!f2.multiple, f2.defaultValue, true)
                        : fb2(e67, !!f2.multiple, f2.multiple ? [] : "", false));
              }
              e67[Pf2] = f2;
            } catch (t3) {
              W3(a2, a2.return, t3);
            }
        }
        break;
      case 6:
        ck(b2, a2);
        ek(a2);
        if (d3 & 4) {
          if (null === a2.stateNode) throw Error(p2(162));
          e67 = a2.stateNode;
          f2 = a2.memoizedProps;
          try {
            e67.nodeValue = f2;
          } catch (t3) {
            W3(a2, a2.return, t3);
          }
        }
        break;
      case 3:
        ck(b2, a2);
        ek(a2);
        if (d3 & 4 && null !== c2 && c2.memoizedState.isDehydrated)
          try {
            bd2(b2.containerInfo);
          } catch (t3) {
            W3(a2, a2.return, t3);
          }
        break;
      case 4:
        ck(b2, a2);
        ek(a2);
        break;
      case 13:
        ck(b2, a2);
        ek(a2);
        e67 = a2.child;
        e67.flags & 8192 &&
          ((f2 = null !== e67.memoizedState),
          (e67.stateNode.isHidden = f2),
          !f2 || (null !== e67.alternate && null !== e67.alternate.memoizedState) || (fk = B2()));
        d3 & 4 && ak(a2);
        break;
      case 22:
        m2 = null !== c2 && null !== c2.memoizedState;
        a2.mode & 1 ? ((U2 = (l2 = U2) || m2), ck(b2, a2), (U2 = l2)) : ck(b2, a2);
        ek(a2);
        if (d3 & 8192) {
          l2 = null !== a2.memoizedState;
          if ((a2.stateNode.isHidden = l2) && !m2 && 0 !== (a2.mode & 1))
            for (V2 = a2, m2 = a2.child; null !== m2; ) {
              for (q3 = V2 = m2; null !== V2; ) {
                r2 = V2;
                y2 = r2.child;
                switch (r2.tag) {
                  case 0:
                  case 11:
                  case 14:
                  case 15:
                    Pj(4, r2, r2.return);
                    break;
                  case 1:
                    Lj(r2, r2.return);
                    var n2 = r2.stateNode;
                    if ("function" === typeof n2.componentWillUnmount) {
                      d3 = r2;
                      c2 = r2.return;
                      try {
                        ((b2 = d3),
                          (n2.props = b2.memoizedProps),
                          (n2.state = b2.memoizedState),
                          n2.componentWillUnmount());
                      } catch (t3) {
                        W3(d3, c2, t3);
                      }
                    }
                    break;
                  case 5:
                    Lj(r2, r2.return);
                    break;
                  case 22:
                    if (null !== r2.memoizedState) {
                      gk(q3);
                      continue;
                    }
                }
                null !== y2 ? ((y2.return = r2), (V2 = y2)) : gk(q3);
              }
              m2 = m2.sibling;
            }
          a: for (m2 = null, q3 = a2; ; ) {
            if (5 === q3.tag) {
              if (null === m2) {
                m2 = q3;
                try {
                  ((e67 = q3.stateNode),
                    l2
                      ? ((f2 = e67.style),
                        "function" === typeof f2.setProperty
                          ? f2.setProperty("display", "none", "important")
                          : (f2.display = "none"))
                      : ((h2 = q3.stateNode),
                        (k3 = q3.memoizedProps.style),
                        (g2 = void 0 !== k3 && null !== k3 && k3.hasOwnProperty("display") ? k3.display : null),
                        (h2.style.display = rb2("display", g2))));
                } catch (t3) {
                  W3(a2, a2.return, t3);
                }
              }
            } else if (6 === q3.tag) {
              if (null === m2)
                try {
                  q3.stateNode.nodeValue = l2 ? "" : q3.memoizedProps;
                } catch (t3) {
                  W3(a2, a2.return, t3);
                }
            } else if (
              ((22 !== q3.tag && 23 !== q3.tag) || null === q3.memoizedState || q3 === a2) &&
              null !== q3.child
            ) {
              q3.child.return = q3;
              q3 = q3.child;
              continue;
            }
            if (q3 === a2) break a;
            for (; null === q3.sibling; ) {
              if (null === q3.return || q3.return === a2) break a;
              m2 === q3 && (m2 = null);
              q3 = q3.return;
            }
            m2 === q3 && (m2 = null);
            q3.sibling.return = q3.return;
            q3 = q3.sibling;
          }
        }
        break;
      case 19:
        ck(b2, a2);
        ek(a2);
        d3 & 4 && ak(a2);
        break;
      case 21:
        break;
      default:
        (ck(b2, a2), ek(a2));
    }
  }
  function ek(a2) {
    var b2 = a2.flags;
    if (b2 & 2) {
      try {
        a: {
          for (var c2 = a2.return; null !== c2; ) {
            if (Tj(c2)) {
              var d3 = c2;
              break a;
            }
            c2 = c2.return;
          }
          throw Error(p2(160));
        }
        switch (d3.tag) {
          case 5:
            var e67 = d3.stateNode;
            d3.flags & 32 && (ob2(e67, ""), (d3.flags &= -33));
            var f2 = Uj(a2);
            Wj(a2, f2, e67);
            break;
          case 3:
          case 4:
            var g2 = d3.stateNode.containerInfo,
              h2 = Uj(a2);
            Vj(a2, h2, g2);
            break;
          default:
            throw Error(p2(161));
        }
      } catch (k3) {
        W3(a2, a2.return, k3);
      }
      a2.flags &= -3;
    }
    b2 & 4096 && (a2.flags &= -4097);
  }
  function hk(a2, b2, c2) {
    V2 = a2;
    ik(a2);
  }
  function ik(a2, b2, c2) {
    for (var d3 = 0 !== (a2.mode & 1); null !== V2; ) {
      var e67 = V2,
        f2 = e67.child;
      if (22 === e67.tag && d3) {
        var g2 = null !== e67.memoizedState || Jj;
        if (!g2) {
          var h2 = e67.alternate,
            k3 = (null !== h2 && null !== h2.memoizedState) || U2;
          h2 = Jj;
          var l2 = U2;
          Jj = g2;
          if ((U2 = k3) && !l2)
            for (V2 = e67; null !== V2; )
              ((g2 = V2),
                (k3 = g2.child),
                22 === g2.tag && null !== g2.memoizedState
                  ? jk(e67)
                  : null !== k3
                    ? ((k3.return = g2), (V2 = k3))
                    : jk(e67));
          for (; null !== f2; ) ((V2 = f2), ik(f2), (f2 = f2.sibling));
          V2 = e67;
          Jj = h2;
          U2 = l2;
        }
        kk(a2);
      } else 0 !== (e67.subtreeFlags & 8772) && null !== f2 ? ((f2.return = e67), (V2 = f2)) : kk(a2);
    }
  }
  function kk(a2) {
    for (; null !== V2; ) {
      var b2 = V2;
      if (0 !== (b2.flags & 8772)) {
        var c2 = b2.alternate;
        try {
          if (0 !== (b2.flags & 8772))
            switch (b2.tag) {
              case 0:
              case 11:
              case 15:
                U2 || Qj(5, b2);
                break;
              case 1:
                var d3 = b2.stateNode;
                if (b2.flags & 4 && !U2)
                  if (null === c2) d3.componentDidMount();
                  else {
                    var e67 = b2.elementType === b2.type ? c2.memoizedProps : Ci2(b2.type, c2.memoizedProps);
                    d3.componentDidUpdate(e67, c2.memoizedState, d3.__reactInternalSnapshotBeforeUpdate);
                  }
                var f2 = b2.updateQueue;
                null !== f2 && sh(b2, f2, d3);
                break;
              case 3:
                var g2 = b2.updateQueue;
                if (null !== g2) {
                  c2 = null;
                  if (null !== b2.child)
                    switch (b2.child.tag) {
                      case 5:
                        c2 = b2.child.stateNode;
                        break;
                      case 1:
                        c2 = b2.child.stateNode;
                    }
                  sh(b2, g2, c2);
                }
                break;
              case 5:
                var h2 = b2.stateNode;
                if (null === c2 && b2.flags & 4) {
                  c2 = h2;
                  var k3 = b2.memoizedProps;
                  switch (b2.type) {
                    case "button":
                    case "input":
                    case "select":
                    case "textarea":
                      k3.autoFocus && c2.focus();
                      break;
                    case "img":
                      k3.src && (c2.src = k3.src);
                  }
                }
                break;
              case 6:
                break;
              case 4:
                break;
              case 12:
                break;
              case 13:
                if (null === b2.memoizedState) {
                  var l2 = b2.alternate;
                  if (null !== l2) {
                    var m2 = l2.memoizedState;
                    if (null !== m2) {
                      var q3 = m2.dehydrated;
                      null !== q3 && bd2(q3);
                    }
                  }
                }
                break;
              case 19:
              case 17:
              case 21:
              case 22:
              case 23:
              case 25:
                break;
              default:
                throw Error(p2(163));
            }
          U2 || (b2.flags & 512 && Rj(b2));
        } catch (r2) {
          W3(b2, b2.return, r2);
        }
      }
      if (b2 === a2) {
        V2 = null;
        break;
      }
      c2 = b2.sibling;
      if (null !== c2) {
        c2.return = b2.return;
        V2 = c2;
        break;
      }
      V2 = b2.return;
    }
  }
  function gk(a2) {
    for (; null !== V2; ) {
      var b2 = V2;
      if (b2 === a2) {
        V2 = null;
        break;
      }
      var c2 = b2.sibling;
      if (null !== c2) {
        c2.return = b2.return;
        V2 = c2;
        break;
      }
      V2 = b2.return;
    }
  }
  function jk(a2) {
    for (; null !== V2; ) {
      var b2 = V2;
      try {
        switch (b2.tag) {
          case 0:
          case 11:
          case 15:
            var c2 = b2.return;
            try {
              Qj(4, b2);
            } catch (k3) {
              W3(b2, c2, k3);
            }
            break;
          case 1:
            var d3 = b2.stateNode;
            if ("function" === typeof d3.componentDidMount) {
              var e67 = b2.return;
              try {
                d3.componentDidMount();
              } catch (k3) {
                W3(b2, e67, k3);
              }
            }
            var f2 = b2.return;
            try {
              Rj(b2);
            } catch (k3) {
              W3(b2, f2, k3);
            }
            break;
          case 5:
            var g2 = b2.return;
            try {
              Rj(b2);
            } catch (k3) {
              W3(b2, g2, k3);
            }
        }
      } catch (k3) {
        W3(b2, b2.return, k3);
      }
      if (b2 === a2) {
        V2 = null;
        break;
      }
      var h2 = b2.sibling;
      if (null !== h2) {
        h2.return = b2.return;
        V2 = h2;
        break;
      }
      V2 = b2.return;
    }
  }
  var lk = Math.ceil,
    mk2 = ua2.ReactCurrentDispatcher,
    nk = ua2.ReactCurrentOwner,
    ok2 = ua2.ReactCurrentBatchConfig,
    K3 = 0,
    Q2 = null,
    Y3 = null,
    Z3 = 0,
    fj = 0,
    ej = Uf2(0),
    T2 = 0,
    pk = null,
    rh = 0,
    qk = 0,
    rk = 0,
    sk = null,
    tk = null,
    fk = 0,
    Gj = Infinity,
    uk2 = null,
    Oi2 = false,
    Pi2 = null,
    Ri2 = null,
    vk = false,
    wk = null,
    xk = 0,
    yk = 0,
    zk = null,
    Ak = -1,
    Bk = 0;
  function R2() {
    return 0 !== (K3 & 6) ? B2() : -1 !== Ak ? Ak : (Ak = B2());
  }
  function yi2(a2) {
    if (0 === (a2.mode & 1)) return 1;
    if (0 !== (K3 & 2) && 0 !== Z3) return Z3 & -Z3;
    if (null !== Kg2.transition) return (0 === Bk && (Bk = yc2()), Bk);
    a2 = C3;
    if (0 !== a2) return a2;
    a2 = window.event;
    a2 = void 0 === a2 ? 16 : jd2(a2.type);
    return a2;
  }
  function gi2(a2, b2, c2, d3) {
    if (50 < yk) throw ((yk = 0), (zk = null), Error(p2(185)));
    Ac2(a2, c2, d3);
    if (0 === (K3 & 2) || a2 !== Q2)
      (a2 === Q2 && (0 === (K3 & 2) && (qk |= c2), 4 === T2 && Ck(a2, Z3)),
        Dk(a2, d3),
        1 === c2 && 0 === K3 && 0 === (b2.mode & 1) && ((Gj = B2() + 500), fg && jg2()));
  }
  function Dk(a2, b2) {
    var c2 = a2.callbackNode;
    wc2(a2, b2);
    var d3 = uc2(a2, a2 === Q2 ? Z3 : 0);
    if (0 === d3) (null !== c2 && bc3(c2), (a2.callbackNode = null), (a2.callbackPriority = 0));
    else if (((b2 = d3 & -d3), a2.callbackPriority !== b2)) {
      null != c2 && bc3(c2);
      if (1 === b2)
        (0 === a2.tag ? ig2(Ek.bind(null, a2)) : hg(Ek.bind(null, a2)),
          Jf2(function () {
            0 === (K3 & 6) && jg2();
          }),
          (c2 = null));
      else {
        switch (Dc2(d3)) {
          case 1:
            c2 = fc2;
            break;
          case 4:
            c2 = gc2;
            break;
          case 16:
            c2 = hc2;
            break;
          case 536870912:
            c2 = jc2;
            break;
          default:
            c2 = hc2;
        }
        c2 = Fk(c2, Gk.bind(null, a2));
      }
      a2.callbackPriority = b2;
      a2.callbackNode = c2;
    }
  }
  function Gk(a2, b2) {
    Ak = -1;
    Bk = 0;
    if (0 !== (K3 & 6)) throw Error(p2(327));
    var c2 = a2.callbackNode;
    if (Hk() && a2.callbackNode !== c2) return null;
    var d3 = uc2(a2, a2 === Q2 ? Z3 : 0);
    if (0 === d3) return null;
    if (0 !== (d3 & 30) || 0 !== (d3 & a2.expiredLanes) || b2) b2 = Ik(a2, d3);
    else {
      b2 = d3;
      var e67 = K3;
      K3 |= 2;
      var f2 = Jk();
      if (Q2 !== a2 || Z3 !== b2) ((uk2 = null), (Gj = B2() + 500), Kk(a2, b2));
      do
        try {
          Lk();
          break;
        } catch (h2) {
          Mk(a2, h2);
        }
      while (1);
      $g();
      mk2.current = f2;
      K3 = e67;
      null !== Y3 ? (b2 = 0) : ((Q2 = null), (Z3 = 0), (b2 = T2));
    }
    if (0 !== b2) {
      2 === b2 && ((e67 = xc2(a2)), 0 !== e67 && ((d3 = e67), (b2 = Nk(a2, e67))));
      if (1 === b2) throw ((c2 = pk), Kk(a2, 0), Ck(a2, d3), Dk(a2, B2()), c2);
      if (6 === b2) Ck(a2, d3);
      else {
        e67 = a2.current.alternate;
        if (
          0 === (d3 & 30) &&
          !Ok(e67) &&
          ((b2 = Ik(a2, d3)), 2 === b2 && ((f2 = xc2(a2)), 0 !== f2 && ((d3 = f2), (b2 = Nk(a2, f2)))), 1 === b2)
        )
          throw ((c2 = pk), Kk(a2, 0), Ck(a2, d3), Dk(a2, B2()), c2);
        a2.finishedWork = e67;
        a2.finishedLanes = d3;
        switch (b2) {
          case 0:
          case 1:
            throw Error(p2(345));
          case 2:
            Pk(a2, tk, uk2);
            break;
          case 3:
            Ck(a2, d3);
            if ((d3 & 130023424) === d3 && ((b2 = fk + 500 - B2()), 10 < b2)) {
              if (0 !== uc2(a2, 0)) break;
              e67 = a2.suspendedLanes;
              if ((e67 & d3) !== d3) {
                R2();
                a2.pingedLanes |= a2.suspendedLanes & e67;
                break;
              }
              a2.timeoutHandle = Ff2(Pk.bind(null, a2, tk, uk2), b2);
              break;
            }
            Pk(a2, tk, uk2);
            break;
          case 4:
            Ck(a2, d3);
            if ((d3 & 4194240) === d3) break;
            b2 = a2.eventTimes;
            for (e67 = -1; 0 < d3; ) {
              var g2 = 31 - oc2(d3);
              f2 = 1 << g2;
              g2 = b2[g2];
              g2 > e67 && (e67 = g2);
              d3 &= ~f2;
            }
            d3 = e67;
            d3 = B2() - d3;
            d3 =
              (120 > d3
                ? 120
                : 480 > d3
                  ? 480
                  : 1080 > d3
                    ? 1080
                    : 1920 > d3
                      ? 1920
                      : 3e3 > d3
                        ? 3e3
                        : 4320 > d3
                          ? 4320
                          : 1960 * lk(d3 / 1960)) - d3;
            if (10 < d3) {
              a2.timeoutHandle = Ff2(Pk.bind(null, a2, tk, uk2), d3);
              break;
            }
            Pk(a2, tk, uk2);
            break;
          case 5:
            Pk(a2, tk, uk2);
            break;
          default:
            throw Error(p2(329));
        }
      }
    }
    Dk(a2, B2());
    return a2.callbackNode === c2 ? Gk.bind(null, a2) : null;
  }
  function Nk(a2, b2) {
    var c2 = sk;
    a2.current.memoizedState.isDehydrated && (Kk(a2, b2).flags |= 256);
    a2 = Ik(a2, b2);
    2 !== a2 && ((b2 = tk), (tk = c2), null !== b2 && Fj(b2));
    return a2;
  }
  function Fj(a2) {
    null === tk ? (tk = a2) : tk.push.apply(tk, a2);
  }
  function Ok(a2) {
    for (var b2 = a2; ; ) {
      if (b2.flags & 16384) {
        var c2 = b2.updateQueue;
        if (null !== c2 && ((c2 = c2.stores), null !== c2))
          for (var d3 = 0; d3 < c2.length; d3++) {
            var e67 = c2[d3],
              f2 = e67.getSnapshot;
            e67 = e67.value;
            try {
              if (!He2(f2(), e67)) return false;
            } catch (g2) {
              return false;
            }
          }
      }
      c2 = b2.child;
      if (b2.subtreeFlags & 16384 && null !== c2) ((c2.return = b2), (b2 = c2));
      else {
        if (b2 === a2) break;
        for (; null === b2.sibling; ) {
          if (null === b2.return || b2.return === a2) return true;
          b2 = b2.return;
        }
        b2.sibling.return = b2.return;
        b2 = b2.sibling;
      }
    }
    return true;
  }
  function Ck(a2, b2) {
    b2 &= ~rk;
    b2 &= ~qk;
    a2.suspendedLanes |= b2;
    a2.pingedLanes &= ~b2;
    for (a2 = a2.expirationTimes; 0 < b2; ) {
      var c2 = 31 - oc2(b2),
        d3 = 1 << c2;
      a2[c2] = -1;
      b2 &= ~d3;
    }
  }
  function Ek(a2) {
    if (0 !== (K3 & 6)) throw Error(p2(327));
    Hk();
    var b2 = uc2(a2, 0);
    if (0 === (b2 & 1)) return (Dk(a2, B2()), null);
    var c2 = Ik(a2, b2);
    if (0 !== a2.tag && 2 === c2) {
      var d3 = xc2(a2);
      0 !== d3 && ((b2 = d3), (c2 = Nk(a2, d3)));
    }
    if (1 === c2) throw ((c2 = pk), Kk(a2, 0), Ck(a2, b2), Dk(a2, B2()), c2);
    if (6 === c2) throw Error(p2(345));
    a2.finishedWork = a2.current.alternate;
    a2.finishedLanes = b2;
    Pk(a2, tk, uk2);
    Dk(a2, B2());
    return null;
  }
  function Qk(a2, b2) {
    var c2 = K3;
    K3 |= 1;
    try {
      return a2(b2);
    } finally {
      ((K3 = c2), 0 === K3 && ((Gj = B2() + 500), fg && jg2()));
    }
  }
  function Rk(a2) {
    null !== wk && 0 === wk.tag && 0 === (K3 & 6) && Hk();
    var b2 = K3;
    K3 |= 1;
    var c2 = ok2.transition,
      d3 = C3;
    try {
      if (((ok2.transition = null), (C3 = 1), a2)) return a2();
    } finally {
      ((C3 = d3), (ok2.transition = c2), (K3 = b2), 0 === (K3 & 6) && jg2());
    }
  }
  function Hj() {
    fj = ej.current;
    E2(ej);
  }
  function Kk(a2, b2) {
    a2.finishedWork = null;
    a2.finishedLanes = 0;
    var c2 = a2.timeoutHandle;
    -1 !== c2 && ((a2.timeoutHandle = -1), Gf2(c2));
    if (null !== Y3)
      for (c2 = Y3.return; null !== c2; ) {
        var d3 = c2;
        wg2(d3);
        switch (d3.tag) {
          case 1:
            d3 = d3.type.childContextTypes;
            null !== d3 && void 0 !== d3 && $f2();
            break;
          case 3:
            zh();
            E2(Wf2);
            E2(H2);
            Eh();
            break;
          case 5:
            Bh(d3);
            break;
          case 4:
            zh();
            break;
          case 13:
            E2(L2);
            break;
          case 19:
            E2(L2);
            break;
          case 10:
            ah(d3.type._context);
            break;
          case 22:
          case 23:
            Hj();
        }
        c2 = c2.return;
      }
    Q2 = a2;
    Y3 = a2 = Pg2(a2.current, null);
    Z3 = fj = b2;
    T2 = 0;
    pk = null;
    rk = qk = rh = 0;
    tk = sk = null;
    if (null !== fh) {
      for (b2 = 0; b2 < fh.length; b2++)
        if (((c2 = fh[b2]), (d3 = c2.interleaved), null !== d3)) {
          c2.interleaved = null;
          var e67 = d3.next,
            f2 = c2.pending;
          if (null !== f2) {
            var g2 = f2.next;
            f2.next = e67;
            d3.next = g2;
          }
          c2.pending = d3;
        }
      fh = null;
    }
    return a2;
  }
  function Mk(a2, b2) {
    do {
      var c2 = Y3;
      try {
        $g();
        Fh.current = Rh;
        if (Ih) {
          for (var d3 = M2.memoizedState; null !== d3; ) {
            var e67 = d3.queue;
            null !== e67 && (e67.pending = null);
            d3 = d3.next;
          }
          Ih = false;
        }
        Hh = 0;
        O2 = N3 = M2 = null;
        Jh = false;
        Kh = 0;
        nk.current = null;
        if (null === c2 || null === c2.return) {
          T2 = 1;
          pk = b2;
          Y3 = null;
          break;
        }
        a: {
          var f2 = a2,
            g2 = c2.return,
            h2 = c2,
            k3 = b2;
          b2 = Z3;
          h2.flags |= 32768;
          if (null !== k3 && "object" === typeof k3 && "function" === typeof k3.then) {
            var l2 = k3,
              m2 = h2,
              q3 = m2.tag;
            if (0 === (m2.mode & 1) && (0 === q3 || 11 === q3 || 15 === q3)) {
              var r2 = m2.alternate;
              r2
                ? ((m2.updateQueue = r2.updateQueue), (m2.memoizedState = r2.memoizedState), (m2.lanes = r2.lanes))
                : ((m2.updateQueue = null), (m2.memoizedState = null));
            }
            var y2 = Ui2(g2);
            if (null !== y2) {
              y2.flags &= -257;
              Vi2(y2, g2, h2, f2, b2);
              y2.mode & 1 && Si2(f2, l2, b2);
              b2 = y2;
              k3 = l2;
              var n2 = b2.updateQueue;
              if (null === n2) {
                var t3 = /* @__PURE__ */ new Set();
                t3.add(k3);
                b2.updateQueue = t3;
              } else n2.add(k3);
              break a;
            } else {
              if (0 === (b2 & 1)) {
                Si2(f2, l2, b2);
                tj();
                break a;
              }
              k3 = Error(p2(426));
            }
          } else if (I2 && h2.mode & 1) {
            var J2 = Ui2(g2);
            if (null !== J2) {
              0 === (J2.flags & 65536) && (J2.flags |= 256);
              Vi2(J2, g2, h2, f2, b2);
              Jg2(Ji2(k3, h2));
              break a;
            }
          }
          f2 = k3 = Ji2(k3, h2);
          4 !== T2 && (T2 = 2);
          null === sk ? (sk = [f2]) : sk.push(f2);
          f2 = g2;
          do {
            switch (f2.tag) {
              case 3:
                f2.flags |= 65536;
                b2 &= -b2;
                f2.lanes |= b2;
                var x2 = Ni2(f2, k3, b2);
                ph(f2, x2);
                break a;
              case 1:
                h2 = k3;
                var w2 = f2.type,
                  u2 = f2.stateNode;
                if (
                  0 === (f2.flags & 128) &&
                  ("function" === typeof w2.getDerivedStateFromError ||
                    (null !== u2 && "function" === typeof u2.componentDidCatch && (null === Ri2 || !Ri2.has(u2))))
                ) {
                  f2.flags |= 65536;
                  b2 &= -b2;
                  f2.lanes |= b2;
                  var F2 = Qi2(f2, h2, b2);
                  ph(f2, F2);
                  break a;
                }
            }
            f2 = f2.return;
          } while (null !== f2);
        }
        Sk(c2);
      } catch (na2) {
        b2 = na2;
        Y3 === c2 && null !== c2 && (Y3 = c2 = c2.return);
        continue;
      }
      break;
    } while (1);
  }
  function Jk() {
    var a2 = mk2.current;
    mk2.current = Rh;
    return null === a2 ? Rh : a2;
  }
  function tj() {
    if (0 === T2 || 3 === T2 || 2 === T2) T2 = 4;
    null === Q2 || (0 === (rh & 268435455) && 0 === (qk & 268435455)) || Ck(Q2, Z3);
  }
  function Ik(a2, b2) {
    var c2 = K3;
    K3 |= 2;
    var d3 = Jk();
    if (Q2 !== a2 || Z3 !== b2) ((uk2 = null), Kk(a2, b2));
    do
      try {
        Tk();
        break;
      } catch (e67) {
        Mk(a2, e67);
      }
    while (1);
    $g();
    K3 = c2;
    mk2.current = d3;
    if (null !== Y3) throw Error(p2(261));
    Q2 = null;
    Z3 = 0;
    return T2;
  }
  function Tk() {
    for (; null !== Y3; ) Uk(Y3);
  }
  function Lk() {
    for (; null !== Y3 && !cc2(); ) Uk(Y3);
  }
  function Uk(a2) {
    var b2 = Vk(a2.alternate, a2, fj);
    a2.memoizedProps = a2.pendingProps;
    null === b2 ? Sk(a2) : (Y3 = b2);
    nk.current = null;
  }
  function Sk(a2) {
    var b2 = a2;
    do {
      var c2 = b2.alternate;
      a2 = b2.return;
      if (0 === (b2.flags & 32768)) {
        if (((c2 = Ej(c2, b2, fj)), null !== c2)) {
          Y3 = c2;
          return;
        }
      } else {
        c2 = Ij(c2, b2);
        if (null !== c2) {
          c2.flags &= 32767;
          Y3 = c2;
          return;
        }
        if (null !== a2) ((a2.flags |= 32768), (a2.subtreeFlags = 0), (a2.deletions = null));
        else {
          T2 = 6;
          Y3 = null;
          return;
        }
      }
      b2 = b2.sibling;
      if (null !== b2) {
        Y3 = b2;
        return;
      }
      Y3 = b2 = a2;
    } while (null !== b2);
    0 === T2 && (T2 = 5);
  }
  function Pk(a2, b2, c2) {
    var d3 = C3,
      e67 = ok2.transition;
    try {
      ((ok2.transition = null), (C3 = 1), Wk(a2, b2, c2, d3));
    } finally {
      ((ok2.transition = e67), (C3 = d3));
    }
    return null;
  }
  function Wk(a2, b2, c2, d3) {
    do Hk();
    while (null !== wk);
    if (0 !== (K3 & 6)) throw Error(p2(327));
    c2 = a2.finishedWork;
    var e67 = a2.finishedLanes;
    if (null === c2) return null;
    a2.finishedWork = null;
    a2.finishedLanes = 0;
    if (c2 === a2.current) throw Error(p2(177));
    a2.callbackNode = null;
    a2.callbackPriority = 0;
    var f2 = c2.lanes | c2.childLanes;
    Bc2(a2, f2);
    a2 === Q2 && ((Y3 = Q2 = null), (Z3 = 0));
    (0 === (c2.subtreeFlags & 2064) && 0 === (c2.flags & 2064)) ||
      vk ||
      ((vk = true),
      Fk(hc2, function () {
        Hk();
        return null;
      }));
    f2 = 0 !== (c2.flags & 15990);
    if (0 !== (c2.subtreeFlags & 15990) || f2) {
      f2 = ok2.transition;
      ok2.transition = null;
      var g2 = C3;
      C3 = 1;
      var h2 = K3;
      K3 |= 4;
      nk.current = null;
      Oj(a2, c2);
      dk(c2, a2);
      Oe2(Df2);
      dd3 = !!Cf2;
      Df2 = Cf2 = null;
      a2.current = c2;
      hk(c2);
      dc2();
      K3 = h2;
      C3 = g2;
      ok2.transition = f2;
    } else a2.current = c2;
    vk && ((vk = false), (wk = a2), (xk = e67));
    f2 = a2.pendingLanes;
    0 === f2 && (Ri2 = null);
    mc2(c2.stateNode);
    Dk(a2, B2());
    if (null !== b2)
      for (d3 = a2.onRecoverableError, c2 = 0; c2 < b2.length; c2++)
        ((e67 = b2[c2]), d3(e67.value, { componentStack: e67.stack, digest: e67.digest }));
    if (Oi2) throw ((Oi2 = false), (a2 = Pi2), (Pi2 = null), a2);
    0 !== (xk & 1) && 0 !== a2.tag && Hk();
    f2 = a2.pendingLanes;
    0 !== (f2 & 1) ? (a2 === zk ? yk++ : ((yk = 0), (zk = a2))) : (yk = 0);
    jg2();
    return null;
  }
  function Hk() {
    if (null !== wk) {
      var a2 = Dc2(xk),
        b2 = ok2.transition,
        c2 = C3;
      try {
        ok2.transition = null;
        C3 = 16 > a2 ? 16 : a2;
        if (null === wk) var d3 = false;
        else {
          a2 = wk;
          wk = null;
          xk = 0;
          if (0 !== (K3 & 6)) throw Error(p2(331));
          var e67 = K3;
          K3 |= 4;
          for (V2 = a2.current; null !== V2; ) {
            var f2 = V2,
              g2 = f2.child;
            if (0 !== (V2.flags & 16)) {
              var h2 = f2.deletions;
              if (null !== h2) {
                for (var k3 = 0; k3 < h2.length; k3++) {
                  var l2 = h2[k3];
                  for (V2 = l2; null !== V2; ) {
                    var m2 = V2;
                    switch (m2.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Pj(8, m2, f2);
                    }
                    var q3 = m2.child;
                    if (null !== q3) ((q3.return = m2), (V2 = q3));
                    else
                      for (; null !== V2; ) {
                        m2 = V2;
                        var r2 = m2.sibling,
                          y2 = m2.return;
                        Sj(m2);
                        if (m2 === l2) {
                          V2 = null;
                          break;
                        }
                        if (null !== r2) {
                          r2.return = y2;
                          V2 = r2;
                          break;
                        }
                        V2 = y2;
                      }
                  }
                }
                var n2 = f2.alternate;
                if (null !== n2) {
                  var t3 = n2.child;
                  if (null !== t3) {
                    n2.child = null;
                    do {
                      var J2 = t3.sibling;
                      t3.sibling = null;
                      t3 = J2;
                    } while (null !== t3);
                  }
                }
                V2 = f2;
              }
            }
            if (0 !== (f2.subtreeFlags & 2064) && null !== g2) ((g2.return = f2), (V2 = g2));
            else
              b: for (; null !== V2; ) {
                f2 = V2;
                if (0 !== (f2.flags & 2048))
                  switch (f2.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Pj(9, f2, f2.return);
                  }
                var x2 = f2.sibling;
                if (null !== x2) {
                  x2.return = f2.return;
                  V2 = x2;
                  break b;
                }
                V2 = f2.return;
              }
          }
          var w2 = a2.current;
          for (V2 = w2; null !== V2; ) {
            g2 = V2;
            var u2 = g2.child;
            if (0 !== (g2.subtreeFlags & 2064) && null !== u2) ((u2.return = g2), (V2 = u2));
            else
              b: for (g2 = w2; null !== V2; ) {
                h2 = V2;
                if (0 !== (h2.flags & 2048))
                  try {
                    switch (h2.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Qj(9, h2);
                    }
                  } catch (na2) {
                    W3(h2, h2.return, na2);
                  }
                if (h2 === g2) {
                  V2 = null;
                  break b;
                }
                var F2 = h2.sibling;
                if (null !== F2) {
                  F2.return = h2.return;
                  V2 = F2;
                  break b;
                }
                V2 = h2.return;
              }
          }
          K3 = e67;
          jg2();
          if (lc2 && "function" === typeof lc2.onPostCommitFiberRoot)
            try {
              lc2.onPostCommitFiberRoot(kc2, a2);
            } catch (na2) {}
          d3 = true;
        }
        return d3;
      } finally {
        ((C3 = c2), (ok2.transition = b2));
      }
    }
    return false;
  }
  function Xk(a2, b2, c2) {
    b2 = Ji2(c2, b2);
    b2 = Ni2(a2, b2, 1);
    a2 = nh(a2, b2, 1);
    b2 = R2();
    null !== a2 && (Ac2(a2, 1, b2), Dk(a2, b2));
  }
  function W3(a2, b2, c2) {
    if (3 === a2.tag) Xk(a2, a2, c2);
    else
      for (; null !== b2; ) {
        if (3 === b2.tag) {
          Xk(b2, a2, c2);
          break;
        } else if (1 === b2.tag) {
          var d3 = b2.stateNode;
          if (
            "function" === typeof b2.type.getDerivedStateFromError ||
            ("function" === typeof d3.componentDidCatch && (null === Ri2 || !Ri2.has(d3)))
          ) {
            a2 = Ji2(c2, a2);
            a2 = Qi2(b2, a2, 1);
            b2 = nh(b2, a2, 1);
            a2 = R2();
            null !== b2 && (Ac2(b2, 1, a2), Dk(b2, a2));
            break;
          }
        }
        b2 = b2.return;
      }
  }
  function Ti2(a2, b2, c2) {
    var d3 = a2.pingCache;
    null !== d3 && d3.delete(b2);
    b2 = R2();
    a2.pingedLanes |= a2.suspendedLanes & c2;
    Q2 === a2 &&
      (Z3 & c2) === c2 &&
      (4 === T2 || (3 === T2 && (Z3 & 130023424) === Z3 && 500 > B2() - fk) ? Kk(a2, 0) : (rk |= c2));
    Dk(a2, b2);
  }
  function Yk(a2, b2) {
    0 === b2 &&
      (0 === (a2.mode & 1) ? (b2 = 1) : ((b2 = sc2), (sc2 <<= 1), 0 === (sc2 & 130023424) && (sc2 = 4194304)));
    var c2 = R2();
    a2 = ih(a2, b2);
    null !== a2 && (Ac2(a2, b2, c2), Dk(a2, c2));
  }
  function uj(a2) {
    var b2 = a2.memoizedState,
      c2 = 0;
    null !== b2 && (c2 = b2.retryLane);
    Yk(a2, c2);
  }
  function bk(a2, b2) {
    var c2 = 0;
    switch (a2.tag) {
      case 13:
        var d3 = a2.stateNode;
        var e67 = a2.memoizedState;
        null !== e67 && (c2 = e67.retryLane);
        break;
      case 19:
        d3 = a2.stateNode;
        break;
      default:
        throw Error(p2(314));
    }
    null !== d3 && d3.delete(b2);
    Yk(a2, c2);
  }
  var Vk;
  Vk = function (a2, b2, c2) {
    if (null !== a2)
      if (a2.memoizedProps !== b2.pendingProps || Wf2.current) dh = true;
      else {
        if (0 === (a2.lanes & c2) && 0 === (b2.flags & 128)) return ((dh = false), yj(a2, b2, c2));
        dh = 0 !== (a2.flags & 131072) ? true : false;
      }
    else ((dh = false), I2 && 0 !== (b2.flags & 1048576) && ug(b2, ng, b2.index));
    b2.lanes = 0;
    switch (b2.tag) {
      case 2:
        var d3 = b2.type;
        ij(a2, b2);
        a2 = b2.pendingProps;
        var e67 = Yf2(b2, H2.current);
        ch(b2, c2);
        e67 = Nh(null, b2, d3, a2, e67, c2);
        var f2 = Sh();
        b2.flags |= 1;
        "object" === typeof e67 && null !== e67 && "function" === typeof e67.render && void 0 === e67.$$typeof
          ? ((b2.tag = 1),
            (b2.memoizedState = null),
            (b2.updateQueue = null),
            Zf2(d3) ? ((f2 = true), cg(b2)) : (f2 = false),
            (b2.memoizedState = null !== e67.state && void 0 !== e67.state ? e67.state : null),
            kh2(b2),
            (e67.updater = Ei2),
            (b2.stateNode = e67),
            (e67._reactInternals = b2),
            Ii2(b2, d3, a2, c2),
            (b2 = jj(null, b2, d3, true, f2, c2)))
          : ((b2.tag = 0), I2 && f2 && vg(b2), Xi2(null, b2, e67, c2), (b2 = b2.child));
        return b2;
      case 16:
        d3 = b2.elementType;
        a: {
          ij(a2, b2);
          a2 = b2.pendingProps;
          e67 = d3._init;
          d3 = e67(d3._payload);
          b2.type = d3;
          e67 = b2.tag = Zk(d3);
          a2 = Ci2(d3, a2);
          switch (e67) {
            case 0:
              b2 = cj(null, b2, d3, a2, c2);
              break a;
            case 1:
              b2 = hj(null, b2, d3, a2, c2);
              break a;
            case 11:
              b2 = Yi2(null, b2, d3, a2, c2);
              break a;
            case 14:
              b2 = $i2(null, b2, d3, Ci2(d3.type, a2), c2);
              break a;
          }
          throw Error(p2(306, d3, ""));
        }
        return b2;
      case 0:
        return (
          (d3 = b2.type),
          (e67 = b2.pendingProps),
          (e67 = b2.elementType === d3 ? e67 : Ci2(d3, e67)),
          cj(a2, b2, d3, e67, c2)
        );
      case 1:
        return (
          (d3 = b2.type),
          (e67 = b2.pendingProps),
          (e67 = b2.elementType === d3 ? e67 : Ci2(d3, e67)),
          hj(a2, b2, d3, e67, c2)
        );
      case 3:
        a: {
          kj(b2);
          if (null === a2) throw Error(p2(387));
          d3 = b2.pendingProps;
          f2 = b2.memoizedState;
          e67 = f2.element;
          lh(a2, b2);
          qh(b2, d3, null, c2);
          var g2 = b2.memoizedState;
          d3 = g2.element;
          if (f2.isDehydrated)
            if (
              ((f2 = {
                element: d3,
                isDehydrated: false,
                cache: g2.cache,
                pendingSuspenseBoundaries: g2.pendingSuspenseBoundaries,
                transitions: g2.transitions,
              }),
              (b2.updateQueue.baseState = f2),
              (b2.memoizedState = f2),
              b2.flags & 256)
            ) {
              e67 = Ji2(Error(p2(423)), b2);
              b2 = lj(a2, b2, d3, c2, e67);
              break a;
            } else if (d3 !== e67) {
              e67 = Ji2(Error(p2(424)), b2);
              b2 = lj(a2, b2, d3, c2, e67);
              break a;
            } else
              for (
                yg = Lf2(b2.stateNode.containerInfo.firstChild),
                  xg = b2,
                  I2 = true,
                  zg2 = null,
                  c2 = Vg2(b2, null, d3, c2),
                  b2.child = c2;
                c2;
              )
                ((c2.flags = (c2.flags & -3) | 4096), (c2 = c2.sibling));
          else {
            Ig2();
            if (d3 === e67) {
              b2 = Zi2(a2, b2, c2);
              break a;
            }
            Xi2(a2, b2, d3, c2);
          }
          b2 = b2.child;
        }
        return b2;
      case 5:
        return (
          Ah(b2),
          null === a2 && Eg2(b2),
          (d3 = b2.type),
          (e67 = b2.pendingProps),
          (f2 = null !== a2 ? a2.memoizedProps : null),
          (g2 = e67.children),
          Ef2(d3, e67) ? (g2 = null) : null !== f2 && Ef2(d3, f2) && (b2.flags |= 32),
          gj(a2, b2),
          Xi2(a2, b2, g2, c2),
          b2.child
        );
      case 6:
        return (null === a2 && Eg2(b2), null);
      case 13:
        return oj(a2, b2, c2);
      case 4:
        return (
          yh(b2, b2.stateNode.containerInfo),
          (d3 = b2.pendingProps),
          null === a2 ? (b2.child = Ug2(b2, null, d3, c2)) : Xi2(a2, b2, d3, c2),
          b2.child
        );
      case 11:
        return (
          (d3 = b2.type),
          (e67 = b2.pendingProps),
          (e67 = b2.elementType === d3 ? e67 : Ci2(d3, e67)),
          Yi2(a2, b2, d3, e67, c2)
        );
      case 7:
        return (Xi2(a2, b2, b2.pendingProps, c2), b2.child);
      case 8:
        return (Xi2(a2, b2, b2.pendingProps.children, c2), b2.child);
      case 12:
        return (Xi2(a2, b2, b2.pendingProps.children, c2), b2.child);
      case 10:
        a: {
          d3 = b2.type._context;
          e67 = b2.pendingProps;
          f2 = b2.memoizedProps;
          g2 = e67.value;
          G3(Wg2, d3._currentValue);
          d3._currentValue = g2;
          if (null !== f2)
            if (He2(f2.value, g2)) {
              if (f2.children === e67.children && !Wf2.current) {
                b2 = Zi2(a2, b2, c2);
                break a;
              }
            } else
              for (f2 = b2.child, null !== f2 && (f2.return = b2); null !== f2; ) {
                var h2 = f2.dependencies;
                if (null !== h2) {
                  g2 = f2.child;
                  for (var k3 = h2.firstContext; null !== k3; ) {
                    if (k3.context === d3) {
                      if (1 === f2.tag) {
                        k3 = mh(-1, c2 & -c2);
                        k3.tag = 2;
                        var l2 = f2.updateQueue;
                        if (null !== l2) {
                          l2 = l2.shared;
                          var m2 = l2.pending;
                          null === m2 ? (k3.next = k3) : ((k3.next = m2.next), (m2.next = k3));
                          l2.pending = k3;
                        }
                      }
                      f2.lanes |= c2;
                      k3 = f2.alternate;
                      null !== k3 && (k3.lanes |= c2);
                      bh(f2.return, c2, b2);
                      h2.lanes |= c2;
                      break;
                    }
                    k3 = k3.next;
                  }
                } else if (10 === f2.tag) g2 = f2.type === b2.type ? null : f2.child;
                else if (18 === f2.tag) {
                  g2 = f2.return;
                  if (null === g2) throw Error(p2(341));
                  g2.lanes |= c2;
                  h2 = g2.alternate;
                  null !== h2 && (h2.lanes |= c2);
                  bh(g2, c2, b2);
                  g2 = f2.sibling;
                } else g2 = f2.child;
                if (null !== g2) g2.return = f2;
                else
                  for (g2 = f2; null !== g2; ) {
                    if (g2 === b2) {
                      g2 = null;
                      break;
                    }
                    f2 = g2.sibling;
                    if (null !== f2) {
                      f2.return = g2.return;
                      g2 = f2;
                      break;
                    }
                    g2 = g2.return;
                  }
                f2 = g2;
              }
          Xi2(a2, b2, e67.children, c2);
          b2 = b2.child;
        }
        return b2;
      case 9:
        return (
          (e67 = b2.type),
          (d3 = b2.pendingProps.children),
          ch(b2, c2),
          (e67 = eh(e67)),
          (d3 = d3(e67)),
          (b2.flags |= 1),
          Xi2(a2, b2, d3, c2),
          b2.child
        );
      case 14:
        return ((d3 = b2.type), (e67 = Ci2(d3, b2.pendingProps)), (e67 = Ci2(d3.type, e67)), $i2(a2, b2, d3, e67, c2));
      case 15:
        return bj(a2, b2, b2.type, b2.pendingProps, c2);
      case 17:
        return (
          (d3 = b2.type),
          (e67 = b2.pendingProps),
          (e67 = b2.elementType === d3 ? e67 : Ci2(d3, e67)),
          ij(a2, b2),
          (b2.tag = 1),
          Zf2(d3) ? ((a2 = true), cg(b2)) : (a2 = false),
          ch(b2, c2),
          Gi2(b2, d3, e67),
          Ii2(b2, d3, e67, c2),
          jj(null, b2, d3, true, a2, c2)
        );
      case 19:
        return xj(a2, b2, c2);
      case 22:
        return dj(a2, b2, c2);
    }
    throw Error(p2(156, b2.tag));
  };
  function Fk(a2, b2) {
    return ac2(a2, b2);
  }
  function $k(a2, b2, c2, d3) {
    this.tag = a2;
    this.key = c2;
    this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
    this.index = 0;
    this.ref = null;
    this.pendingProps = b2;
    this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
    this.mode = d3;
    this.subtreeFlags = this.flags = 0;
    this.deletions = null;
    this.childLanes = this.lanes = 0;
    this.alternate = null;
  }
  function Bg2(a2, b2, c2, d3) {
    return new $k(a2, b2, c2, d3);
  }
  function aj(a2) {
    a2 = a2.prototype;
    return !(!a2 || !a2.isReactComponent);
  }
  function Zk(a2) {
    if ("function" === typeof a2) return aj(a2) ? 1 : 0;
    if (void 0 !== a2 && null !== a2) {
      a2 = a2.$$typeof;
      if (a2 === Da2) return 11;
      if (a2 === Ga2) return 14;
    }
    return 2;
  }
  function Pg2(a2, b2) {
    var c2 = a2.alternate;
    null === c2
      ? ((c2 = Bg2(a2.tag, b2, a2.key, a2.mode)),
        (c2.elementType = a2.elementType),
        (c2.type = a2.type),
        (c2.stateNode = a2.stateNode),
        (c2.alternate = a2),
        (a2.alternate = c2))
      : ((c2.pendingProps = b2), (c2.type = a2.type), (c2.flags = 0), (c2.subtreeFlags = 0), (c2.deletions = null));
    c2.flags = a2.flags & 14680064;
    c2.childLanes = a2.childLanes;
    c2.lanes = a2.lanes;
    c2.child = a2.child;
    c2.memoizedProps = a2.memoizedProps;
    c2.memoizedState = a2.memoizedState;
    c2.updateQueue = a2.updateQueue;
    b2 = a2.dependencies;
    c2.dependencies = null === b2 ? null : { lanes: b2.lanes, firstContext: b2.firstContext };
    c2.sibling = a2.sibling;
    c2.index = a2.index;
    c2.ref = a2.ref;
    return c2;
  }
  function Rg2(a2, b2, c2, d3, e67, f2) {
    var g2 = 2;
    d3 = a2;
    if ("function" === typeof a2) aj(a2) && (g2 = 1);
    else if ("string" === typeof a2) g2 = 5;
    else
      a: switch (a2) {
        case ya2:
          return Tg2(c2.children, e67, f2, b2);
        case za2:
          g2 = 8;
          e67 |= 8;
          break;
        case Aa2:
          return ((a2 = Bg2(12, c2, b2, e67 | 2)), (a2.elementType = Aa2), (a2.lanes = f2), a2);
        case Ea2:
          return ((a2 = Bg2(13, c2, b2, e67)), (a2.elementType = Ea2), (a2.lanes = f2), a2);
        case Fa2:
          return ((a2 = Bg2(19, c2, b2, e67)), (a2.elementType = Fa2), (a2.lanes = f2), a2);
        case Ia3:
          return pj(c2, e67, f2, b2);
        default:
          if ("object" === typeof a2 && null !== a2)
            switch (a2.$$typeof) {
              case Ba2:
                g2 = 10;
                break a;
              case Ca2:
                g2 = 9;
                break a;
              case Da2:
                g2 = 11;
                break a;
              case Ga2:
                g2 = 14;
                break a;
              case Ha2:
                g2 = 16;
                d3 = null;
                break a;
            }
          throw Error(p2(130, null == a2 ? a2 : typeof a2, ""));
      }
    b2 = Bg2(g2, c2, b2, e67);
    b2.elementType = a2;
    b2.type = d3;
    b2.lanes = f2;
    return b2;
  }
  function Tg2(a2, b2, c2, d3) {
    a2 = Bg2(7, a2, d3, b2);
    a2.lanes = c2;
    return a2;
  }
  function pj(a2, b2, c2, d3) {
    a2 = Bg2(22, a2, d3, b2);
    a2.elementType = Ia3;
    a2.lanes = c2;
    a2.stateNode = { isHidden: false };
    return a2;
  }
  function Qg(a2, b2, c2) {
    a2 = Bg2(6, a2, null, b2);
    a2.lanes = c2;
    return a2;
  }
  function Sg2(a2, b2, c2) {
    b2 = Bg2(4, null !== a2.children ? a2.children : [], a2.key, b2);
    b2.lanes = c2;
    b2.stateNode = { containerInfo: a2.containerInfo, pendingChildren: null, implementation: a2.implementation };
    return b2;
  }
  function al3(a2, b2, c2, d3, e67) {
    this.tag = b2;
    this.containerInfo = a2;
    this.finishedWork = this.pingCache = this.current = this.pendingChildren = null;
    this.timeoutHandle = -1;
    this.callbackNode = this.pendingContext = this.context = null;
    this.callbackPriority = 0;
    this.eventTimes = zc2(0);
    this.expirationTimes = zc2(-1);
    this.entangledLanes =
      this.finishedLanes =
      this.mutableReadLanes =
      this.expiredLanes =
      this.pingedLanes =
      this.suspendedLanes =
      this.pendingLanes =
        0;
    this.entanglements = zc2(0);
    this.identifierPrefix = d3;
    this.onRecoverableError = e67;
    this.mutableSourceEagerHydrationData = null;
  }
  function bl3(a2, b2, c2, d3, e67, f2, g2, h2, k3) {
    a2 = new al3(a2, b2, c2, h2, k3);
    1 === b2 ? ((b2 = 1), true === f2 && (b2 |= 8)) : (b2 = 0);
    f2 = Bg2(3, null, null, b2);
    a2.current = f2;
    f2.stateNode = a2;
    f2.memoizedState = {
      element: d3,
      isDehydrated: c2,
      cache: null,
      transitions: null,
      pendingSuspenseBoundaries: null,
    };
    kh2(f2);
    return a2;
  }
  function cl3(a2, b2, c2) {
    var d3 = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
    return { $$typeof: wa2, key: null == d3 ? null : "" + d3, children: a2, containerInfo: b2, implementation: c2 };
  }
  function dl3(a2) {
    if (!a2) return Vf2;
    a2 = a2._reactInternals;
    a: {
      if (Vb2(a2) !== a2 || 1 !== a2.tag) throw Error(p2(170));
      var b2 = a2;
      do {
        switch (b2.tag) {
          case 3:
            b2 = b2.stateNode.context;
            break a;
          case 1:
            if (Zf2(b2.type)) {
              b2 = b2.stateNode.__reactInternalMemoizedMergedChildContext;
              break a;
            }
        }
        b2 = b2.return;
      } while (null !== b2);
      throw Error(p2(171));
    }
    if (1 === a2.tag) {
      var c2 = a2.type;
      if (Zf2(c2)) return bg2(a2, c2, b2);
    }
    return b2;
  }
  function el2(a2, b2, c2, d3, e67, f2, g2, h2, k3) {
    a2 = bl3(c2, d3, true, a2, e67, f2, g2, h2, k3);
    a2.context = dl3(null);
    c2 = a2.current;
    d3 = R2();
    e67 = yi2(c2);
    f2 = mh(d3, e67);
    f2.callback = void 0 !== b2 && null !== b2 ? b2 : null;
    nh(c2, f2, e67);
    a2.current.lanes = e67;
    Ac2(a2, e67, d3);
    Dk(a2, d3);
    return a2;
  }
  function fl2(a2, b2, c2, d3) {
    var e67 = b2.current,
      f2 = R2(),
      g2 = yi2(e67);
    c2 = dl3(c2);
    null === b2.context ? (b2.context = c2) : (b2.pendingContext = c2);
    b2 = mh(f2, g2);
    b2.payload = { element: a2 };
    d3 = void 0 === d3 ? null : d3;
    null !== d3 && (b2.callback = d3);
    a2 = nh(e67, b2, g2);
    null !== a2 && (gi2(a2, e67, g2, f2), oh(a2, e67, g2));
    return g2;
  }
  function gl3(a2) {
    a2 = a2.current;
    if (!a2.child) return null;
    switch (a2.child.tag) {
      case 5:
        return a2.child.stateNode;
      default:
        return a2.child.stateNode;
    }
  }
  function hl3(a2, b2) {
    a2 = a2.memoizedState;
    if (null !== a2 && null !== a2.dehydrated) {
      var c2 = a2.retryLane;
      a2.retryLane = 0 !== c2 && c2 < b2 ? c2 : b2;
    }
  }
  function il3(a2, b2) {
    hl3(a2, b2);
    (a2 = a2.alternate) && hl3(a2, b2);
  }
  function jl3() {
    return null;
  }
  var kl2 =
    "function" === typeof reportError
      ? reportError
      : function (a2) {
          console.error(a2);
        };
  function ll3(a2) {
    this._internalRoot = a2;
  }
  ml3.prototype.render = ll3.prototype.render = function (a2) {
    var b2 = this._internalRoot;
    if (null === b2) throw Error(p2(409));
    fl2(a2, b2, null, null);
  };
  ml3.prototype.unmount = ll3.prototype.unmount = function () {
    var a2 = this._internalRoot;
    if (null !== a2) {
      this._internalRoot = null;
      var b2 = a2.containerInfo;
      Rk(function () {
        fl2(null, a2, null, null);
      });
      b2[uf2] = null;
    }
  };
  function ml3(a2) {
    this._internalRoot = a2;
  }
  ml3.prototype.unstable_scheduleHydration = function (a2) {
    if (a2) {
      var b2 = Hc2();
      a2 = { blockedOn: null, target: a2, priority: b2 };
      for (var c2 = 0; c2 < Qc2.length && 0 !== b2 && b2 < Qc2[c2].priority; c2++);
      Qc2.splice(c2, 0, a2);
      0 === c2 && Vc2(a2);
    }
  };
  function nl2(a2) {
    return !(!a2 || (1 !== a2.nodeType && 9 !== a2.nodeType && 11 !== a2.nodeType));
  }
  function ol3(a2) {
    return !(
      !a2 ||
      (1 !== a2.nodeType &&
        9 !== a2.nodeType &&
        11 !== a2.nodeType &&
        (8 !== a2.nodeType || " react-mount-point-unstable " !== a2.nodeValue))
    );
  }
  function pl2() {}
  function ql3(a2, b2, c2, d3, e67) {
    if (e67) {
      if ("function" === typeof d3) {
        var f2 = d3;
        d3 = function () {
          var a3 = gl3(g2);
          f2.call(a3);
        };
      }
      var g2 = el2(b2, d3, a2, 0, null, false, false, "", pl2);
      a2._reactRootContainer = g2;
      a2[uf2] = g2.current;
      sf2(8 === a2.nodeType ? a2.parentNode : a2);
      Rk();
      return g2;
    }
    for (; (e67 = a2.lastChild); ) a2.removeChild(e67);
    if ("function" === typeof d3) {
      var h2 = d3;
      d3 = function () {
        var a3 = gl3(k3);
        h2.call(a3);
      };
    }
    var k3 = bl3(a2, 0, false, null, null, false, false, "", pl2);
    a2._reactRootContainer = k3;
    a2[uf2] = k3.current;
    sf2(8 === a2.nodeType ? a2.parentNode : a2);
    Rk(function () {
      fl2(b2, k3, c2, d3);
    });
    return k3;
  }
  function rl2(a2, b2, c2, d3, e67) {
    var f2 = c2._reactRootContainer;
    if (f2) {
      var g2 = f2;
      if ("function" === typeof e67) {
        var h2 = e67;
        e67 = function () {
          var a3 = gl3(g2);
          h2.call(a3);
        };
      }
      fl2(b2, g2, a2, e67);
    } else g2 = ql3(c2, b2, a2, e67, d3);
    return gl3(g2);
  }
  Ec2 = function (a2) {
    switch (a2.tag) {
      case 3:
        var b2 = a2.stateNode;
        if (b2.current.memoizedState.isDehydrated) {
          var c2 = tc2(b2.pendingLanes);
          0 !== c2 && (Cc2(b2, c2 | 1), Dk(b2, B2()), 0 === (K3 & 6) && ((Gj = B2() + 500), jg2()));
        }
        break;
      case 13:
        (Rk(function () {
          var b3 = ih(a2, 1);
          if (null !== b3) {
            var c3 = R2();
            gi2(b3, a2, 1, c3);
          }
        }),
          il3(a2, 1));
    }
  };
  Fc2 = function (a2) {
    if (13 === a2.tag) {
      var b2 = ih(a2, 134217728);
      if (null !== b2) {
        var c2 = R2();
        gi2(b2, a2, 134217728, c2);
      }
      il3(a2, 134217728);
    }
  };
  Gc2 = function (a2) {
    if (13 === a2.tag) {
      var b2 = yi2(a2),
        c2 = ih(a2, b2);
      if (null !== c2) {
        var d3 = R2();
        gi2(c2, a2, b2, d3);
      }
      il3(a2, b2);
    }
  };
  Hc2 = function () {
    return C3;
  };
  Ic3 = function (a2, b2) {
    var c2 = C3;
    try {
      return ((C3 = a2), b2());
    } finally {
      C3 = c2;
    }
  };
  yb2 = function (a2, b2, c2) {
    switch (b2) {
      case "input":
        bb2(a2, c2);
        b2 = c2.name;
        if ("radio" === c2.type && null != b2) {
          for (c2 = a2; c2.parentNode; ) c2 = c2.parentNode;
          c2 = c2.querySelectorAll("input[name=" + JSON.stringify("" + b2) + '][type="radio"]');
          for (b2 = 0; b2 < c2.length; b2++) {
            var d3 = c2[b2];
            if (d3 !== a2 && d3.form === a2.form) {
              var e67 = Db2(d3);
              if (!e67) throw Error(p2(90));
              Wa2(d3);
              bb2(d3, e67);
            }
          }
        }
        break;
      case "textarea":
        ib2(a2, c2);
        break;
      case "select":
        ((b2 = c2.value), null != b2 && fb2(a2, !!c2.multiple, b2, false));
    }
  };
  Gb2 = Qk;
  Hb2 = Rk;
  var sl3 = { usingClientEntryPoint: false, Events: [Cb2, ue2, Db2, Eb2, Fb2, Qk] },
    tl2 = { findFiberByHostInstance: Wc2, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" };
  var ul3 = {
    bundleType: tl2.bundleType,
    version: tl2.version,
    rendererPackageName: tl2.rendererPackageName,
    rendererConfig: tl2.rendererConfig,
    overrideHookState: null,
    overrideHookStateDeletePath: null,
    overrideHookStateRenamePath: null,
    overrideProps: null,
    overridePropsDeletePath: null,
    overridePropsRenamePath: null,
    setErrorHandler: null,
    setSuspenseHandler: null,
    scheduleUpdate: null,
    currentDispatcherRef: ua2.ReactCurrentDispatcher,
    findHostInstanceByFiber: function (a2) {
      a2 = Zb2(a2);
      return null === a2 ? null : a2.stateNode;
    },
    findFiberByHostInstance: tl2.findFiberByHostInstance || jl3,
    findHostInstancesForRefresh: null,
    scheduleRefresh: null,
    scheduleRoot: null,
    setRefreshHandler: null,
    getCurrentFiber: null,
    reconcilerVersion: "18.3.1-next-f1338f8080-20240426",
  };
  if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
    var vl2 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!vl2.isDisabled && vl2.supportsFiber)
      try {
        ((kc2 = vl2.inject(ul3)), (lc2 = vl2));
      } catch (a2) {}
  }
  reactDom_production_min.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = sl3;
  reactDom_production_min.createPortal = function (a2, b2) {
    var c2 = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
    if (!nl2(b2)) throw Error(p2(200));
    return cl3(a2, b2, null, c2);
  };
  reactDom_production_min.createRoot = function (a2, b2) {
    if (!nl2(a2)) throw Error(p2(299));
    var c2 = false,
      d3 = "",
      e67 = kl2;
    null !== b2 &&
      void 0 !== b2 &&
      (true === b2.unstable_strictMode && (c2 = true),
      void 0 !== b2.identifierPrefix && (d3 = b2.identifierPrefix),
      void 0 !== b2.onRecoverableError && (e67 = b2.onRecoverableError));
    b2 = bl3(a2, 1, false, null, null, c2, false, d3, e67);
    a2[uf2] = b2.current;
    sf2(8 === a2.nodeType ? a2.parentNode : a2);
    return new ll3(b2);
  };
  reactDom_production_min.findDOMNode = function (a2) {
    if (null == a2) return null;
    if (1 === a2.nodeType) return a2;
    var b2 = a2._reactInternals;
    if (void 0 === b2) {
      if ("function" === typeof a2.render) throw Error(p2(188));
      a2 = Object.keys(a2).join(",");
      throw Error(p2(268, a2));
    }
    a2 = Zb2(b2);
    a2 = null === a2 ? null : a2.stateNode;
    return a2;
  };
  reactDom_production_min.flushSync = function (a2) {
    return Rk(a2);
  };
  reactDom_production_min.hydrate = function (a2, b2, c2) {
    if (!ol3(b2)) throw Error(p2(200));
    return rl2(null, a2, b2, true, c2);
  };
  reactDom_production_min.hydrateRoot = function (a2, b2, c2) {
    if (!nl2(a2)) throw Error(p2(405));
    var d3 = (null != c2 && c2.hydratedSources) || null,
      e67 = false,
      f2 = "",
      g2 = kl2;
    null !== c2 &&
      void 0 !== c2 &&
      (true === c2.unstable_strictMode && (e67 = true),
      void 0 !== c2.identifierPrefix && (f2 = c2.identifierPrefix),
      void 0 !== c2.onRecoverableError && (g2 = c2.onRecoverableError));
    b2 = el2(b2, null, a2, 1, null != c2 ? c2 : null, e67, false, f2, g2);
    a2[uf2] = b2.current;
    sf2(a2);
    if (d3)
      for (a2 = 0; a2 < d3.length; a2++)
        ((c2 = d3[a2]),
          (e67 = c2._getVersion),
          (e67 = e67(c2._source)),
          null == b2.mutableSourceEagerHydrationData
            ? (b2.mutableSourceEagerHydrationData = [c2, e67])
            : b2.mutableSourceEagerHydrationData.push(c2, e67));
    return new ml3(b2);
  };
  reactDom_production_min.render = function (a2, b2, c2) {
    if (!ol3(b2)) throw Error(p2(200));
    return rl2(null, a2, b2, false, c2);
  };
  reactDom_production_min.unmountComponentAtNode = function (a2) {
    if (!ol3(a2)) throw Error(p2(40));
    return a2._reactRootContainer
      ? (Rk(function () {
          rl2(null, null, a2, false, function () {
            a2._reactRootContainer = null;
            a2[uf2] = null;
          });
        }),
        true)
      : false;
  };
  reactDom_production_min.unstable_batchedUpdates = Qk;
  reactDom_production_min.unstable_renderSubtreeIntoContainer = function (a2, b2, c2, d3) {
    if (!ol3(c2)) throw Error(p2(200));
    if (null == a2 || void 0 === a2._reactInternals) throw Error(p2(38));
    return rl2(a2, b2, c2, false, d3);
  };
  reactDom_production_min.version = "18.3.1-next-f1338f8080-20240426";
  return reactDom_production_min;
}
var hasRequiredReactDom;
function requireReactDom() {
  if (hasRequiredReactDom) return reactDom.exports;
  hasRequiredReactDom = 1;
  function checkDCE2() {
    if (
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function"
    ) {
      return;
    }
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE2);
    } catch (err) {
      console.error(err);
    }
  }
  {
    checkDCE2();
    reactDom.exports = requireReactDom_production_min();
  }
  return reactDom.exports;
}
var hasRequiredClient;
function requireClient() {
  if (hasRequiredClient) return client$1;
  hasRequiredClient = 1;
  var m2 = requireReactDom();
  {
    client$1.createRoot = m2.createRoot;
    client$1.hydrateRoot = m2.hydrateRoot;
  }
  return client$1;
}
var clientExports = requireClient();
var reactDomExports = requireReactDom();
var a = Object.prototype.hasOwnProperty;
var h = typeof Float32Array < `u` ? Float32Array : Array;
function b() {
  var e67 = new h(16);
  return (
    h != Float32Array &&
      ((e67[1] = 0),
      (e67[2] = 0),
      (e67[3] = 0),
      (e67[4] = 0),
      (e67[6] = 0),
      (e67[7] = 0),
      (e67[8] = 0),
      (e67[9] = 0),
      (e67[11] = 0),
      (e67[12] = 0),
      (e67[13] = 0),
      (e67[14] = 0)),
    (e67[0] = 1),
    (e67[5] = 1),
    (e67[10] = 1),
    (e67[15] = 1),
    e67
  );
}
export { clientExports, jsxRuntimeExports, React, reactDomExports, reactExports };

