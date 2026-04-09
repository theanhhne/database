const { Sequelize, DataTypes, Op } = require('sequelize');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- 1. CẤU HÌNH KẾT NỐI ---
const sequelize = new Sequelize('PhoneStoreDB', 'sa', '123456', {
    host: 'localhost',
    dialect: 'mssql',
    dialectOptions: {
        options: {
            instanceName: 'SQLEXPRESS',
            encrypt: false,
            trustServerCertificate: true
        }
    },
    logging: false
});

// --- 2. ĐỊNH NGHĨA 14 MODEL (Sửa chỗ này để không bị lỗi NULL) ---

const ChucVi = sequelize.define('ChucVi', {
    ChucVi_id: { type: DataTypes.STRING(20), primaryKey: true },
    CV_Ten: DataTypes.STRING(100),
    Salary: DataTypes.DECIMAL(18, 0)
}, { tableName: 'ChucVi', timestamps: false });

const KhachHang = sequelize.define('KhachHang', {
    MaKH: { type: DataTypes.STRING(20), primaryKey: true },
    TenKH: DataTypes.STRING(100),
    SDT: DataTypes.STRING(15),
    DiaChi: DataTypes.STRING(255),
    Email: DataTypes.STRING(100) // Bổ sung dòng này
}, { tableName: 'KHACH_HANG', timestamps: false });

const HangSX = sequelize.define('HangSX', {
    MaHSX: { type: DataTypes.STRING(20), primaryKey: true },
    TenHSX: DataTypes.STRING(100)
}, { tableName: 'HANG_SAN_XUAT', timestamps: false });

const NhaCungCap = sequelize.define('NhaCungCap', {
    MaNCC: { type: DataTypes.STRING(20), primaryKey: true },
    TenNCC: DataTypes.STRING(150),
    SDT: DataTypes.STRING(15)
}, { tableName: 'NHA_CUNG_CAP', timestamps: false });

const CuaHang = sequelize.define('CuaHang', {
    MaCH: { type: DataTypes.STRING(20), primaryKey: true },
    TenCH: DataTypes.STRING(100)
}, { tableName: 'CUA_HANG', timestamps: false });

const CaLam = sequelize.define('CaLam', {
    MaCL: { type: DataTypes.STRING(20), primaryKey: true },
    TenCL: DataTypes.STRING(50)
}, { tableName: 'Ca_Lam', timestamps: false });

const NhanVien = sequelize.define('NhanVien', {
    MaNV: { type: DataTypes.STRING(20), primaryKey: true },
    ChucVi_id: DataTypes.STRING(20),
    NV_Ten: DataTypes.STRING(100),
    NV_Address: DataTypes.STRING(255),
    NV_Status: DataTypes.STRING(50)
}, { tableName: 'NhanVien', timestamps: false });

const DienThoai = sequelize.define('DienThoai', {
    MaDT: { type: DataTypes.STRING(20), primaryKey: true },
    TenDT: DataTypes.STRING(200),
    MaHSX: DataTypes.STRING(20),
    GiaBan: DataTypes.DECIMAL(18, 0)
}, { tableName: 'DIEN_THOAI', timestamps: false });

const TonKho = sequelize.define('TonKho', {
    MaCH: { type: DataTypes.STRING(20), primaryKey: true },
    MaDT: { type: DataTypes.STRING(20), primaryKey: true },
    SoLuongTon: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: 'TON_KHO', timestamps: false });

// SỬA MODEL PHIEU_NHAP: Thêm MaNV và MaCH để không bị NULL
const PhieuNhap = sequelize.define('PhieuNhap', {
    MaPN: { type: DataTypes.STRING(20), primaryKey: true },
    NgayNhap: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    MaNCC: DataTypes.STRING(20),
    MaNV: DataTypes.STRING(20), // Thêm cột này
    MaCH: DataTypes.STRING(20), // Thêm cột này
    TongTien: DataTypes.DECIMAL(18, 0)
}, { tableName: 'PHIEU_NHAP', timestamps: false });

// SỬA MODEL HOA_DON: Thêm MaCH để lưu cửa hàng
const HoaDon = sequelize.define('HoaDon', {
    MaHD: { type: DataTypes.STRING(20), primaryKey: true },
    NgayLap: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    MaKH: DataTypes.STRING(20),
    MaNV: DataTypes.STRING(20),
    MaCH: DataTypes.STRING(20), // Thêm cột này
    TongTien: DataTypes.DECIMAL(18, 0)
}, { tableName: 'HOA_DON', timestamps: false });

const KhoIMEI = sequelize.define('KhoIMEI', {
    IMEI: { type: DataTypes.STRING(50), primaryKey: true },
    MaDT: DataTypes.STRING(20),
    Trang_Thai: DataTypes.STRING(50)
}, { tableName: 'KHO_IMEI', timestamps: false });

const BaoHanh = sequelize.define('BaoHanh', {
    MaBH: { type: DataTypes.STRING(20), primaryKey: true },
    MaHD: DataTypes.STRING(20),
    NoiDung: DataTypes.STRING(255),
    TrangThai: DataTypes.STRING(50)
}, { tableName: 'BAO_HANH', timestamps: false });

const ChamCong = sequelize.define('ChamCong', {
    MaCC: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    MaNV: DataTypes.STRING(20),
    MaCL: DataTypes.STRING(20),
    ThoiGian_CC: DataTypes.DATE,
    TrangThai_CC: DataTypes.STRING(50)
}, { tableName: 'Cham_Cong', timestamps: false });

const CT_HoaDon = sequelize.define('CT_HoaDon', {
    MaHD: { type: DataTypes.STRING(20), primaryKey: true },
    MaDT: { type: DataTypes.STRING(20), primaryKey: true },
    SoLuong: DataTypes.INTEGER,
    DonGia: DataTypes.DECIMAL(18, 0),
    ThanhTien: DataTypes.DECIMAL(18, 0)
}, { tableName: 'CT_HOA_DON', timestamps: false });

const CT_PhieuNhap = sequelize.define('CT_PhieuNhap', {
    MaPN: { type: DataTypes.STRING(20), primaryKey: true },
    MaDT: { type: DataTypes.STRING(20), primaryKey: true },
    SoLuong: DataTypes.INTEGER,
    DonGia: DataTypes.DECIMAL(18, 0),
    ThanhTien: DataTypes.DECIMAL(18, 0)
}, { tableName: 'CT_PHIEU_NHAP', timestamps: false });

// --- 3. THIẾT LẬP MỐI QUAN HỆ ---
NhanVien.belongsTo(ChucVi, { foreignKey: 'ChucVi_id' });
DienThoai.belongsTo(HangSX, { foreignKey: 'MaHSX' });
PhieuNhap.belongsTo(NhaCungCap, { foreignKey: 'MaNCC' });
HoaDon.belongsTo(KhachHang, { foreignKey: 'MaKH' });
HoaDon.belongsTo(NhanVien, { foreignKey: 'MaNV' });
KhoIMEI.belongsTo(DienThoai, { foreignKey: 'MaDT' });
BaoHanh.belongsTo(HoaDon, { foreignKey: 'MaHD' });
ChamCong.belongsTo(NhanVien, { foreignKey: 'MaNV' });
ChamCong.belongsTo(CaLam, { foreignKey: 'MaCL' });

// --- 4. HỆ THỐNG API GENERIC ---
const models = {
    'nhan-vien': { model: NhanVien, pk: 'MaNV', include: ChucVi },
    'chuc-vi': { model: ChucVi, pk: 'ChucVi_id' },
    'khach-hang': { model: KhachHang, pk: 'MaKH' },
    'hang-sx': { model: HangSX, pk: 'MaHSX' },
    'nha-cung-cap': { model: NhaCungCap, pk: 'MaNCC' },
    'cua-hang': { model: CuaHang, pk: 'MaCH' },
    'ca-lam': { model: CaLam, pk: 'MaCL' },
    'dien-thoai': { model: DienThoai, pk: 'MaDT', include: HangSX },
    'ton-kho': { model: TonKho, pk: 'MaDT' },
    'phieu-nhap': { model: PhieuNhap, pk: 'MaPN', include: NhaCungCap },
    'hoa-don': { model: HoaDon, pk: 'MaHD', include: KhachHang },
    'kho-imei': { model: KhoIMEI, pk: 'IMEI', include: DienThoai },
    'bao-hanh': { model: BaoHanh, pk: 'MaBH', include: HoaDon },
    'cham-cong': { model: ChamCong, pk: 'MaCC', include: NhanVien }
};

// --- [SỬA LẠI] HÀM XỬ LÝ GIAO DỊCH TỔNG LỰC ---
app.post('/api/giao-dich', async (req, res) => {
    const { loai, maKH_NCC, maNV, maCH, danhSachHang } = req.body;
    const transaction = await sequelize.transaction(); 
    
    try {
        const isXuat = loai === 'xuat';
        const prefix = isXuat ? 'HD' : 'PN';
        const parentModel = isXuat ? HoaDon : PhieuNhap;
        const parentPK = isXuat ? 'MaHD' : 'MaPN';
        const childModel = isXuat ? CT_HoaDon : CT_PhieuNhap;

        // 1. Tự động nhảy mã
        const lastRec = await parentModel.findOne({ order: [[parentPK, 'DESC']], transaction });
        const nextNum = lastRec ? parseInt(lastRec[parentPK].replace(prefix, '')) + 1 : 1;
        const maGD = `${prefix}${nextNum.toString().padStart(2, '0')}`;

        let tongTienHD = 0;
        const chiTietToSave = [];

        // 2. Duyệt giỏ hàng để tính tổng tiền, tạo chi tiết và trừ kho
        for (let item of danhSachHang) {
            const thanhTien = item.SoLuong * item.DonGia;
            tongTienHD += thanhTien;

            const qtyChange = isXuat ? -item.SoLuong : item.SoLuong;
            const stock = await TonKho.findOne({ where: { MaCH: maCH, MaDT: item.MaDT }, transaction });
            
            if (stock) {
                await stock.update({ SoLuongTon: stock.SoLuongTon + qtyChange }, { transaction });
            } else if (!isXuat) {
                await TonKho.create({ MaCH: maCH, MaDT: item.MaDT, SoLuongTon: item.SoLuong }, { transaction });
            } else {
                throw new Error(`Sản phẩm ${item.MaDT} không đủ tồn kho!`);
            }

            chiTietToSave.push({
                [parentPK]: maGD,
                MaDT: item.MaDT,
                SoLuong: item.SoLuong,
                DonGia: item.DonGia,
                ThanhTien: thanhTien
            });
        }

        // 3. Lưu bản ghi cha 
        await parentModel.create({
            [parentPK]: maGD,
            MaNV: maNV, 
            MaCH: maCH,
            [isXuat ? 'MaKH' : 'MaNCC']: maKH_NCC,
            TongTien: tongTienHD,
            NgayLap: new Date()
        }, { transaction });

        // 4. Lưu danh sách chi tiết (Lưu nhiều mặt hàng cùng lúc)
        await childModel.bulkCreate(chiTietToSave, { transaction });

        await transaction.commit();
        res.json({ message: "Thành công!", maGD, tongTien: tongTienHD });
    } catch (err) {
        await transaction.rollback();
        res.status(400).send("Lỗi nghiệp vụ: " + err.message);
    }
});

// Các API khác giữ nguyên như bản cũ của bạn
app.get('/api/:table', async (req, res) => {
    try {
        const target = models[req.params.table];
        if (!target) return res.status(404).send("Bảng không tồn tại");
        const searchQuery = req.query.q;
        let whereClause = {};
        if (searchQuery) {
            const stringFields = Object.keys(target.model.rawAttributes).filter(key => target.model.rawAttributes[key].type instanceof DataTypes.STRING);
            whereClause = { [Op.or]: stringFields.map(field => ({ [field]: { [Op.substring]: searchQuery } })) };
        }
        const data = await target.model.findAll({ where: whereClause, include: target.include ? [target.include] : [] });
        res.json(data);
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/api/:table', async (req, res) => {
    try {
        const target = models[req.params.table];
        const newData = await target.model.create(req.body);
        res.json({ message: "Thêm thành công!", data: newData });
    } catch (err) { res.status(400).send("Lỗi: " + err.message); }
});

app.delete('/api/:table/:id', async (req, res) => {
    try {
        const target = models[req.params.table];
        await target.model.destroy({ where: { [target.pk]: req.params.id } });
        res.json({ message: "Đã xóa bản ghi " + req.params.id });
    } catch (err) { res.status(500).send(err.message); }
});

app.put('/api/:table/:id', async (req, res) => {
    try {
        const target = models[req.params.table];
        await target.model.update(req.body, { where: { [target.pk]: req.params.id } });
        res.json({ message: "Cập nhật thành công!" });
    } catch (err) { res.status(400).send("Lỗi cập nhật: " + err.message); }
});

const PORT = 3000;
sequelize.authenticate().then(() => {
    console.log('--- KẾT NỐI SQL SERVER THÀNH CÔNG ---');
    app.listen(PORT, () => console.log(`Server chạy tại: http://localhost:${PORT}`));
}).catch(err => console.error('Lỗi kết nối database:', err));