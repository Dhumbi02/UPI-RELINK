import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";

function useLoad(url) {
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let active = true;
    api
      .get(url)
      .then((res) => active && setState({ data: res.data }))
      .catch((e) => active && setState({ error: errorMessage(e) }));
    return () => { active = false; };
  }, [url]);
  return state;
}

function Status({ loading, error, empty }) {
  if (loading) return <div className="info-card"><p>Loading...</p></div>;
  if (error) return <div className="info-card"><p className="error">{error}</p></div>;
  return <div className="info-card"><p>{empty}</p></div>;
}

export function ComplaintStatus() {
  const { data, loading, error } = useLoad("/complaint/mine");
  if (!data?.complaints.length) {
    return <Status loading={loading} error={error} empty="You have not filed any complaints yet." />;
  }
  return data.complaints.map((c) => (
    <div className="info-card" key={c.id}>
      <h3>{c.description} <span className="badge warn">{c.status}</span></h3>
      <p>
        {new Date(c.createdAt).toLocaleString()} · {c.mobile}
        {c.upiId && ` · ${c.upiId}`}
        {c.amount && ` · ₹${c.amount}`}
      </p>
      <p>Reference: {c.id}</p>
    </div>
  ));
}

export function Notifications({ user }) {
  const { data, loading, error } = useLoad(`/notification/${user.mobile}`);
  const items = Object.entries(data?.notifications || {}).reverse();
  if (!items.length) return <Status loading={loading} error={error} empty="No notifications." />;
  return items.map(([id, n]) => (
    <div className="info-card" key={id}>
      <h3>{n.message}</h3>
      <p>{new Date(n.createdAt).toLocaleString()} · {n.status}</p>
    </div>
  ));
}
