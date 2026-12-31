// set by the Worker on every request it forwards, so a client cannot choose its own address
export const ADDRESS_HEADER = 'X-Room-Address'
// this address guessed too many codes: only someone who already has a seat may come in
export const SEAT_ONLY_HEADER = 'X-Room-Seat-Only'
