"use client";

import { useState } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0xfD88d09469fD0cF593F6D2b4cc5CeCacA252b668";
const TOKEN_ADDRESS = "0x60d823Ba6B2CB64C5944CD3b7840277655018bA5";
const TOKEN_SYMBOL = "Ut";

export default function Home() {
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState("0");
  const [loading, setLoading] = useState(false);

  const getProvider = () => {
    if (!window.ethereum) {
      alert("Установите MetaMask");
      return null;
    }
    return new ethers.BrowserProvider(window.ethereum);
  };

  const loadBalance = async (userAddress) => {
    const provider = getProvider();
    if (!provider) return;

    const token = new ethers.Contract(
      TOKEN_ADDRESS,
      ["function balanceOf(address) view returns (uint256)"],
      provider
    );

    const rawBalance = await token.balanceOf(userAddress);
    setBalance(ethers.formatUnits(rawBalance, 18));
  };

  const connect = async () => {
    try {
      const provider = getProvider();
      if (!provider) return;

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      setAccount(accounts[0]);
      await loadBalance(accounts[0]);
    } catch (err) {
      alert("Ошибка подключения: " + err.message);
    }
  };

  const stake = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return alert("Введите корректную сумму");
    }

    setLoading(true);

    try {
      const provider = getProvider();
      if (!provider) return;

      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();
      const value = ethers.parseUnits(amount, 18);

      const token = new ethers.Contract(
        TOKEN_ADDRESS,
        ["function approve(address spender, uint256 amount) public returns (bool)"],
        signer
      );

      const staking = new ethers.Contract(
        CONTRACT_ADDRESS,
        ["function stake(uint256 amount)"],
        signer
      );

      await (await token.approve(CONTRACT_ADDRESS, value)).wait();
      await (await staking.stake(value)).wait();

      await loadBalance(userAddress);
      alert("Токены успешно отправлены в стейкинг!");
    } catch (err) {
      console.error(err);
      alert("Ошибка: " + (err.reason || err.data?.message || err.message));
    }

    setLoading(false);
  };

  const unstake = async () => {
    setLoading(true);

    try {
      const provider = getProvider();
      if (!provider) return;

      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();

      const staking = new ethers.Contract(
        CONTRACT_ADDRESS,
        ["function unstake()"],
        signer
      );

      await (await staking.unstake()).wait();

      await loadBalance(userAddress);
      alert("Стейк и награда выведены!");
    } catch (err) {
      console.error(err);
      alert("Ошибка: " + (err.reason || err.data?.message || err.message));
    }

    setLoading(false);
  };

  return (
    <main style={styles.page}>
      <section style={styles.wrapper}>
        <div style={styles.leftPanel}>
          <p style={styles.badge}>DeFi staking dApp</p>

          <h1 style={styles.title}>Staking</h1>

          <div style={styles.stats}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Ваш баланс</span>
              <strong style={styles.statValue}>
                {Number(balance).toFixed(4)} {TOKEN_SYMBOL}
              </strong>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <button
            onClick={connect}
            style={account ? styles.walletConnected : styles.walletButton}
          >
            {account
              ? `Connected: ${account.slice(0, 6)}...${account.slice(-4)}`
              : "Connect Wallet"}
          </button>

          <div style={styles.inputBox}>
            <input
              type="number"
              placeholder="0.0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={styles.input}
            />
            <span style={styles.symbol}>{TOKEN_SYMBOL}</span>
          </div>

          <button disabled={loading} onClick={stake} style={styles.stakeButton}>
            {loading ? "..." : "Stake"}
          </button>

          <button
            disabled={loading}
            onClick={unstake}
            style={styles.unstakeButton}
          >
            Withdraw
          </button>
        </div>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #111827, #312e81, #0f766e)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  wrapper: {
    width: "900px",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },

  leftPanel: {
    color: "white",
    padding: "30px",
  },

  badge: {
    marginBottom: "10px",
  },

  title: {
    fontSize: "40px",
  },

  stats: {
    marginTop: "20px",
  },

  statBox: {
    background: "rgba(255,255,255,0.1)",
    padding: "15px",
    borderRadius: "12px",
  },

  statLabel: {
    fontSize: "12px",
  },

  statValue: {
    fontSize: "18px",
  },

  card: {
    background: "#ffffff",
    padding: "30px",
    borderRadius: "20px",
  },

  walletButton: {
    width: "100%",
    padding: "12px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    marginBottom: "20px",
  },

  walletConnected: {
    width: "100%",
    padding: "12px",
    background: "#e0e7ff",
    borderRadius: "12px",
    marginBottom: "20px",
  },

  inputBox: {
    position: "relative",
    marginBottom: "20px",
  },

  input: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #ccc",
    background: "#ffffff",
    color: "#000000",              
    WebkitTextFillColor: "#000000" 
  },

  symbol: {
    position: "absolute",
    right: "10px",
    top: "12px",
  },

  stakeButton: {
    width: "100%",
    padding: "12px",
    background: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "12px",
    marginBottom: "10px",
  },

  unstakeButton: {
    width: "100%",
    padding: "12px",
    background: "#f97316",
    color: "white",
    border: "none",
    borderRadius: "12px",
  },
};