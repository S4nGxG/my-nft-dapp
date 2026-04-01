import { useState } from 'react';
import { ethers } from 'ethers';
import MyNFT_ABI from './utils/MyNFT.json';
import './App.css';

const contractAddress = "0x954bC0DAbea389bc9702179d72F7A29A38B78959";
const metadataURI = "ipfs://bafkreieeo5nzytxuz3orlshkzwvqnzowwtyim5k7l2ad6zc7cs4ibjj3gq";

function App() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [mintingStatus, setMintingStatus] = useState(null);
  const [txHash, setTxHash] = useState(null);
  const [tokenId, setTokenId] = useState("");
  const [nftData, setNftData] = useState(null);
  const [myNFTs, setMyNFTs] = useState([]);

  const fixURL = (url) => {
    if (!url) return "";
    if (url.startsWith("ipfs://")) {
      return url.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
    }
    return url;
  };

  async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
      } catch (error) { console.error(error); }
    } else { alert('Hãy cài đặt MetaMask!'); }
  }

  async function handleMint() {
    if (!walletAddress) return alert("Kết nối ví đã bạn ơi!");
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const contract = new ethers.Contract(contractAddress, MyNFT_ABI, signer);

      setMintingStatus("⏳ Đang chuẩn bị giao dịch...");
      const mintFee = ethers.utils.parseEther("0.01");
      const tx = await contract.safeMint(walletAddress, metadataURI, { value: mintFee });

      setMintingStatus("⛓️ Đang chờ xác nhận trên Blockchain...");
      await tx.wait();
      setMintingStatus("✅ Mint thành công!");
      setTxHash(tx.hash);
      loadMyNFTs(); // Tự động load lại danh sách sau khi mint
    } catch (error) {
      setMintingStatus("❌ Lỗi: " + (error.code === 4001 ? "Bạn đã từ chối" : "Thất bại"));
    }
  }

  async function fetchNFT() {
    if (!tokenId) return alert("Nhập Token ID");
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const contract = new ethers.Contract(contractAddress, MyNFT_ABI, provider);
      const uri = await contract.tokenURI(tokenId);
      
      const res = await fetch(fixURL(uri));
      const data = await res.json();
      setNftData(data);
    } catch (error) { alert("Không tìm thấy NFT này!"); }
  }

  async function loadMyNFTs() {
    if (!walletAddress) return;
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const contract = new ethers.Contract(contractAddress, MyNFT_ABI, provider);
      const balance = await contract.balanceOf(walletAddress);
      
      let items = [];
      for (let i = 0; i < balance.toNumber(); i++) {
        const tid = await contract.tokenOfOwnerByIndex(walletAddress, i);
        const uri = await contract.tokenURI(tid);
        const res = await fetch(fixURL(uri));
        const data = await res.json();
        items.push({ tokenId: tid.toString(), ...data });
      }
      setMyNFTs(items);
    } catch (error) { console.error(error); }
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h2>My NFT DApp</h2>
        <button onClick={connectWallet} className="connect-btn">
          {walletAddress ? `${walletAddress.slice(0,6)}...${walletAddress.slice(-4)}` : "Connect Wallet"}
        </button>
      </nav>

      <div className="container">
        {walletAddress ? (
          <>
            <div className="grid-top">
              {/* Box 1: MINT */}
              <div className="card mint-card">
                <h3>Mint NFT Collection</h3>
                <p className="price">Giá: 0.01 ETH</p>
                <button onClick={handleMint} className="primary-btn">Mint New NFT</button>
                {mintingStatus && <p className="status">{mintingStatus}</p>}
                {txHash && <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer" className="tx-link">View Transaction</a>}
              </div>

              {/* Box 2: SEARCH */}
              <div className="card search-card">
                <h3>Tra cứu NFT ID</h3>
                <div className="search-bar">
                  <input type="number" placeholder="Token ID" value={tokenId} onChange={(e) => setTokenId(e.target.value)} />
                  <button onClick={fetchNFT}>Search</button>
                </div>
                {nftData && (
                  <div className="search-result">
                    <img src={fixURL(nftData.image)} alt="nft" />
                    <h4>{nftData.name}</h4>
                  </div>
                )}
              </div>
            </div>

            {/* Box 3: COLLECTION */}
            <div className="card collection-card">
              <div className="header-flex">
                <h3>Bộ sưu tập của bạn</h3>
                <button onClick={loadMyNFTs} className="refresh-btn">🔄 Refresh</button>
              </div>
              <div className="nft-grid">
                {myNFTs.map((nft, i) => (
                  <div key={i} className="nft-item">
                    <div className="id-badge">#{nft.tokenId}</div>
                    <img src={fixURL(nft.image)} alt="nft" />
                    <p className="nft-name">{nft.name}</p>
                  </div>
                ))}
              </div>
              {myNFTs.length === 0 && <p className="empty">Chưa có NFT nào trong ví này.</p>}
            </div>
          </>
        ) : (
          <div className="hero">
            <h1>Welcome to NFT DApp</h1>
            <p>Vui lòng kết nối ví MetaMask để bắt đầu.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;