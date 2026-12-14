const VOTER_ID = /^[A-Za-z0-9-]{8,64}$/;
function createApi(store) {
  const valid = value => typeof value === 'string' && VOTER_ID.test(value);
  return {
    coffees(voter) { return {status:200,body:store.all(valid(voter)?voter:null)}; },
    vote(id,voter) {
      if(!valid(voter)) return {status:400,body:{error:'Missing or invalid X-Voter-Id header.'}};
      if(!/^\d+$/.test(String(id)) || !Number.isSafeInteger(Number(id))) return {status:404,body:{error:'Coffee not found.'}};
      return store.vote(Number(id),voter);
    },
    leaderboard(limit) {
      const n = limit === undefined ? 5 : (typeof limit==='string' && /^\d+$/.test(limit) ? Number(limit) : NaN);
      if(!Number.isInteger(n)||n<1||n>12) return {status:400,body:{error:'Limit must be a whole number from 1 to 12.'}};
      return {status:200,body:store.leaderboard(n)};
    }
  };
}
module.exports={createApi};
