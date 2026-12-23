// Things worth saying in the middle of a fight, one tap each. `ping` also marks the spot for friends in the same place.
export const SIGNALS = {
  help: { text: 'Help!', ping: true, bad: true }, here: { text: 'Over here', ping: true }, wait: { text: 'Wait' }, go: { text: 'Let\'s go' },
  thanks: { text: 'Thank you' }, nice: { text: 'Nice one' }, sorry: { text: 'Sorry' }, laugh: { text: 'Ha!' },
};
export const heardSignal = (name, key, where) => `${SIGNALS[key].text}${where && SIGNALS[key].ping ? ` I am in ${where}.` : ''}`;
