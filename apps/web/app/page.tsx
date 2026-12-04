"use client";

import { useEffect, useState, type FormEvent } from "react";

const API =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
const TOKEN_KEY = "staff_token";

type User = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "STAFF";
};

type Status = { _id: string; count: number };

type Dashboard = {
  orders: number;
  revenue: number;
  activeOrders: number;
  byStatus: Status[];
};

type LoginResponse = {
  accessToken: string;
  user: User;
};

async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = window.localStorage.getItem(TOKEN_KEY);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    window.localStorage.removeItem(TOKEN_KEY);
  }

  const body = (await response.json().catch(() => null)) as
    | T
    | { message?: string }
    | null;

  if (!response.ok) {
    const message =
      body && typeof body === "object" && "message" in body
        ? body.message
        : undefined;

    throw new Error(message || "Erreur de connexion à l'API");
  }

  return body as T;
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<Dashboard | null>(null);
  const [email, setEmail] = useState("admin@restaurant.fr");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY);

    if (!token) return;

    api<User>("/auth/me")
      .then(async (currentUser) => {
        setUser(currentUser);
        setData(await api<Dashboard>("/analytics/dashboard"));
      })
      .catch(() => {
        window.localStorage.removeItem(TOKEN_KEY);
      });
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    let result: LoginResponse;

    try {
      result = await api<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    } catch {
      setError("Identifiants invalides ou API indisponible");
      return;
    }

    window.localStorage.setItem(TOKEN_KEY, result.accessToken);
    setUser(result.user);

    try {
      setData(await api<Dashboard>("/analytics/dashboard"));
    } catch {
      setError(
        "Connexion réussie, mais le tableau de bord est indisponible"
      );
    }
  }

  function logout() {
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setData(null);
  }

  // PAGE DE CONNEXION
  if (!user) {
    return (
      <main className="login">
        <section>
          <div className="mark">GS</div>

          <p className="eyebrow">GESTION STAFF</p>

          <h1>Le service, en ordre.</h1>

          <p className="muted">
            Pilotez votre restaurant depuis un espace simple et opérationnel.
          </p>

          <form onSubmit={login}>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Mot de passe
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {error && <p className="error">{error}</p>}

            <button type="submit">Se connecter</button>
          </form>

          <small>Démo : admin@restaurant.fr · Admin123!</small>
        </section>

        <aside>
          <span>01 / PILOTAGE</span>
          <h2>Une vision claire de chaque service.</h2>
        </aside>
      </main>
    );
  }

  // TABLEAU DE BORD
  return (
    <main className="layout">
      <aside className="side">
        <div className="logo">
          <b>GS</b>

          <strong>
            Gestion Staff
            <small>Restaurant central</small>
          </strong>
        </div>

        <nav>
          <a className="selected">Vue d’ensemble</a>
          <a>Commandes</a>
          <a>Produits</a>
          <a>Catégories</a>
          <a>Équipe</a>
        </nav>

        <button className="logout" onClick={logout}>
          Se déconnecter
        </button>
      </aside>

      <section className="content">
        <header>
          <div>
            <p className="eyebrow">
              {user.role === "STAFF"
                ? "ESPACE OPÉRATIONNEL"
                : "ESPACE ADMINISTRATION"}
            </p>

            <h1>
              Bonjour, {user.name.split(" ")[0]} <span>✦</span>
            </h1>
          </div>

          <small>Vendredi 06 novembre 2026</small>
        </header>

        <div className="hero">
          <p>● Service en cours</p>

          <h2>Voici votre activité du jour.</h2>

          <span>
            Les indicateurs se mettent à jour à chaque commande.
          </span>
        </div>

        <div className="cards">
          <article>
            <small>COMMANDES</small>
            <b>{data?.orders ?? "—"}</b>
            <span>Total enregistré</span>
          </article>

          <article>
            <small>CHIFFRE D’AFFAIRES</small>
            <b>
              {data ? `${data.revenue.toFixed(2)} €` : "—"}
            </b>
            <span>Hors commandes annulées</span>
          </article>

          <article>
            <small>EN COURS</small>
            <b>{data?.activeOrders ?? "—"}</b>
            <span>À traiter</span>
          </article>
        </div>

        <section className="panel">
          <p className="eyebrow">SUIVI OPÉRATIONNEL</p>

          <h2>Commandes par statut</h2>

          {(data?.byStatus ?? []).map((x) => (
            <div className="row" key={x._id}>
              <strong>{x._id}</strong>

              <i>
                <em
                  style={{
                    width: `${Math.min(100, x.count * 15)}%`,
                  }}
                />
              </i>

              <b>{x.count}</b>
            </div>
          ))}
        </section>
      </section>
    </main>
  );
}
