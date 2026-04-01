# 🚀 My NFT DApp - Sepolia Testnet

Ứng dụng phi tập trung (DApp) hỗ trợ Mint, tra cứu và quản lý bộ sưu tập NFT trên mạng thử nghiệm Ethereum Sepolia.

## 🛠️ Tính năng chính
* **Kết nối ví**: Tích hợp MetaMask.
* **Mint NFT**: Phí **0.01 ETH**, giới hạn tối đa **100 NFT**.
* **Tra cứu**: Nhập ID để xem thông tin NFT (Tên, Mô tả, Ảnh từ IPFS).
* **Bộ sưu tập**: Hiển thị toàn bộ NFT ví đang sở hữu (ERC721Enumerable).

## 💻 Công nghệ
* **Smart Contract**: Solidity, OpenZeppelin (ERC721, Enumerable, URIStorage).
* **Frontend**: React.js, Ethers.js (v5.7).
* **Storage**: IPFS (Pinata).
* **Network**: Ethereum Sepolia.

## 🏃 Cách chạy dự án
1. **Cài đặt thư viện**:
   ```bash
   npm install
   npm install ethers@5.7
   ```

2. **Khởi chạy**:
   ```bash
   npm start
   ```