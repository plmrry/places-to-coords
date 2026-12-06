// @ts-check

const _mapToCallback = function _mapToCallback(fn) {
  return function (inputEmitter) {
    const outputEmitter = Emitter();
    inputEmitter.addCallback(function (err, data) {
      fn(err, data, (error, result) =>
        outputEmitter.callCallbacks(error, result),
      );
    });
    return outputEmitter;
  };
};

const Emitter = function Emitter() {
  const callbacks = new Set();
  let _onEmpty = () => {};
  const emitter = {
    addCallback: function addCallback(cb) {
      callbacks.add(cb);
      return emitter;
    },
    callCallbacks: function callCallbacks(err, data) {
      callbacks.forEach(function (cb) {
        try {
          cb(err, data);
        } catch (err2) {
          console.error(err2);
        }
      });
      return emitter;
    },
    compose: function compose(fn) {
      return fn(emitter);
    },
    mapToCallback: function mapToCallback(fn) {
      return emitter.compose(_mapToCallback(fn));
    },
    onEmpty: function onEmpty(fn) {
      _onEmpty = fn;
      return emitter;
    },
    removeCallback: function removeCallback(cb) {
      callbacks.delete(cb);
      if (callbacks.size === 0) {
        _onEmpty();
      }
      return emitter;
    },
  };
  return emitter;
};

Emitter["combineEmitters"] = function combine(input) {
  const out = {};
  const count = Object.keys(input).length;
  const outEmitter = Emitter();
  const check = function check() {
    if (Object.keys(out).length === count) {
      outEmitter.callCallbacks(null, out);
    }
  };
  Object.keys(input).forEach(function (key) {
    const emitter = input[key];
    emitter.addCallback(function (err, data) {
      if (err) return outEmitter.callCallbacks(err, null);
      out[key] = data;
      check();
    });
  });
  return outEmitter;
};

const throttleWith = (with$, max) => {
  return (input$) => {
    const output$ = Emitter();
    const pending = [];
    let active = 0;
    const check = () => {
      if (active < max) {
        const next = pending.pop();
        if (!next) return;
        const { data, err } = next;
        active++;
        output$.callCallbacks(err, data);
      }
    };
    input$.addCallback((err, data) => {
      pending.push({ data, err });
      check();
    });
    with$.addCallback((_err, _data) => {
      active--;
      check();
    });
    return output$;
  };
};

export { Emitter, throttleWith };
