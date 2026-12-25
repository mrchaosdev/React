export type Pool = { name: string; usdc: number; eth: number; fee: number };

/** ETH received for `amount` USDC from one constant-product pool. */
export function quote(pool: Pool, amount: number) {
  const paid = amount * (1 - pool.fee);
  return (pool.eth * paid) / (pool.usdc + paid);
}

/**
 * Cut the order into slices and give each slice to whichever pool pays most
 * for it at that moment. Returns the USDC sent to each pool.
 */
export function split(pools: Pool[], amount: number, slices = 400) {
  const sent = pools.map(() => 0);
  const slice = amount / slices;
  if (!(slice > 0)) return sent;
  for (let i = 0; i < slices; i++) {
    let best = 0;
    let most = -1;
    pools.forEach((pool, index) => {
      const gain = quote(pool, sent[index] + slice) - quote(pool, sent[index]);
      if (gain > most) {
        most = gain;
        best = index;
      }
    });
    sent[best] += slice;
  }
  return sent;
}
