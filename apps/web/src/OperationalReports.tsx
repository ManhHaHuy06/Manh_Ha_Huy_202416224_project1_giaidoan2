import { Alert, Button, Card, Col, Row, Space, Statistic } from 'antd';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getCrm, messageFor } from './api';

type Value = number | string | null;
type Reviews = { orders: Value; tickets: Value };
type Channel = 'ALL' | 'ONLINE' | 'POS';
type Report = Record<
  'M01' | 'M02' | 'M03' | 'M04' | 'M05' | 'M06' | 'M07' | 'M08' | 'M10' | 'M11' | 'M12' |
  'M13' | 'M14' | 'M15' | 'M19' | 'M20' | 'M21' | 'M22' | 'M23' | 'M25' | 'M26' | 'M27', Value
> & {
  M09: Record<'ONLINE' | 'POS', Value>;
  M16: Reviews; M17: Reviews; M18: Reviews;
  M24: { earned: number; spent: number };
  M28: Record<'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED', number>;
  viewedAt: string; undatedProfiles: number; uncertainTotalProfiles: number;
};

const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
const dateTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short',
});
const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 2 });
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const minute = (seconds: number) => number.format(seconds / 60) + ' phút';

function display(value: Value, format = number.format) {
  if (value === null) return 'N/A';
  if (typeof value === 'string') return money.format(BigInt(value));
  return format(value);
}

type Metric = [string, string, string];
function MetricGroup({ title, metrics }: { title: string; metrics: Metric[] }) {
  return <section aria-label={title}>
    <h2>{title}</h2>
    <Row gutter={[12, 12]}>
      {metrics.map(([id, label, value]) => <Col key={label} xs={24} sm={12} lg={8} xl={6}>
        <Card size="small" data-metric={id}><Statistic title={label} value={value} /></Card>
      </Col>)}
    </Row>
  </section>;
}

export function OperationalReports() {
  const today = dateFormat.format(new Date());
  const [start, setStart] = useState(today.slice(0, 8) + '01');
  const [through, setThrough] = useState(today);
  const [channel, setChannel] = useState<Channel>('ALL');
  const [query, setQuery] = useState<{ start: string; end: string; channel: Channel }>();
  const [report, setReport] = useState<Report>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!query) return;
    const abort = new AbortController();
    void getCrm<Report>('/reports/operations', query, abort.signal).then(setReport).catch(cause => {
      if (!abort.signal.aborted) setError(messageFor(cause));
    }).finally(() => {
      if (!abort.signal.aborted) setBusy(false);
    });
    return () => abort.abort();
  }, [query]);

  function viewReport() {
    setError('');
    setReport(undefined);
    if (start > through || through === '9999-12-31') {
      setError('Chọn kỳ báo cáo hợp lệ.');
      return;
    }
    const end = new Date(through + 'T00:00:00Z');
    end.setUTCDate(end.getUTCDate() + 1);
    setBusy(true);
    setQuery({ start, end: end.toISOString().slice(0, 10), channel });
  }

  return <main className="workspace reports-page">
    <Link to="/khu-vuc/SUPPORT_MANAGER">Về trang quản lý</Link>
    <h1>Báo cáo hoạt động</h1>
    <form className="work-panel report-filters" onSubmit={event => { event.preventDefault(); viewReport(); }}>
      <Space wrap align="end">
        <label style={{ display: 'grid' }}>Từ ngày
          <input type="date" required value={start} onChange={event => setStart(event.target.value)} />
        </label>
        <label style={{ display: 'grid' }}>Đến hết ngày
          <input type="date" required min={start} value={through} onChange={event => setThrough(event.target.value)} />
        </label>
        <label style={{ display: 'grid' }}>Kênh bán hàng
          <select value={channel} onChange={event => setChannel(event.target.value as Channel)}>
            <option value="ALL">Tất cả</option><option value="ONLINE">Online</option><option value="POS">Tại quầy</option>
          </select>
        </label>
        <Button type="primary" htmlType="submit" loading={busy}>Xem báo cáo</Button>
      </Space>
    </form>
    <p>Kỳ tính theo ngày Việt Nam. N/A biểu thị chỉ số thiếu dữ liệu để tính.</p>
    {error && <Alert type="error" showIcon message={error} />}
    {report && <>
      <p aria-live="polite">Số liệu tại {dateTime.format(new Date(report.viewedAt))}. Điểm đang giữ và ticket tồn đọng phản ánh thời điểm xem.</p>
      {report.undatedProfiles > 0 && <Alert type="info" showIcon
        message={`${report.undatedProfiles} hồ sơ cũ thiếu ngày đăng ký, ngoài số hội viên mới theo kỳ.`}
        description={report.uncertainTotalProfiles > 0
          ? `Tổng cuối kỳ là số đã xác định. Có ${report.uncertainTotalProfiles} hồ sơ chưa xác định đã tồn tại vào cuối kỳ hay chưa.`
          : undefined} />}
      <MetricGroup title="Hội viên" metrics={[
        ['M01','Tổng hội viên cuối kỳ',display(report.M01)], ['M02','Hội viên đăng ký trong kỳ',display(report.M02)],
        ['M03','Hội viên đã mua',display(report.M03)], ['M04','Tỷ lệ hội viên mua lại',display(report.M04,percent.format)],
        ['M05','Hội viên lâu không mua (90 ngày)',display(report.M05)],
        ['M10','Số đơn trung bình mỗi hội viên đã mua',display(report.M10)],
      ]} />
      <section className="work-panel channel-distribution" aria-labelledby="channel-distribution-title" data-metric="M09">
        <h2 id="channel-distribution-title">Tỷ trọng giá trị mua theo kênh</h2>
        {([
          ['Online', report.M09.ONLINE],
          ['Tại quầy', report.M09.POS],
        ] as const).map(([label, value]) => <div className="channel-share" key={label}>
          <span>{label}</span>
          {typeof value === 'number' ? <meter min={0} max={1} value={value} aria-label={label} /> : <span />}
          <strong>{display(value, percent.format)}</strong>
        </div>)}
      </section>
      <MetricGroup title="Bán hàng và giao hàng" metrics={[
        ['M06','Giá trị thực trả phần hàng',display(report.M06)], ['M07','Giao dịch hoàn thành',display(report.M07)],
        ['M08','Giá trị trung bình mỗi giao dịch',display(report.M08,money.format)],
        ['M11','Đơn phát sinh trong kỳ',display(report.M11)], ['M12','Tỷ lệ đơn hủy',display(report.M12,percent.format)],
        ['M13','Tỷ lệ đơn hoàn thành',display(report.M13,percent.format)], ['M14','Đơn giao thất bại',display(report.M14)],
        ['M15','Thời gian giao thành công trung bình',display(report.M15,minute)], ['M27','Phí giao hàng',display(report.M27)],
      ]} />
      <MetricGroup title="Đánh giá" metrics={[
        ['M16','Điểm trung bình đánh giá đơn',display(report.M16.orders)],
        ['M16','Điểm trung bình đánh giá hỗ trợ',display(report.M16.tickets)],
        ['M17','Tỷ lệ đánh giá đơn tích cực',display(report.M17.orders,percent.format)],
        ['M17','Tỷ lệ đánh giá hỗ trợ tích cực',display(report.M17.tickets,percent.format)],
        ['M18','Tỷ lệ đánh giá đơn tiêu cực',display(report.M18.orders,percent.format)],
        ['M18','Tỷ lệ đánh giá hỗ trợ tiêu cực',display(report.M18.tickets,percent.format)],
        ['M19','Tỷ lệ đơn hội viên có đánh giá',display(report.M19,percent.format)],
        ['M26','Tỷ lệ ticket đã đóng có đánh giá',display(report.M26,percent.format)],
      ]} />
      <MetricGroup title="Hỗ trợ khách hàng" metrics={[
        ['M20','Ticket tạo trong kỳ',display(report.M20)], ['M21','Tỷ lệ ticket đã giải quyết',display(report.M21,percent.format)],
        ['M22','Thời gian phản hồi đầu tiên trung bình',display(report.M22,minute)],
        ['M23','Thời gian giải quyết trung bình',display(report.M23,minute)],
        ['M28','Ticket mới chờ phân công',display(report.M28.OPEN)],
        ['M28','Ticket đang xử lý',display(report.M28.IN_PROGRESS)],
        ['M28','Ticket chờ khách hàng',display(report.M28.WAITING_CUSTOMER)],
        ['M28','Ticket đã giải quyết chờ đóng',display(report.M28.RESOLVED)],
      ]} />
      <MetricGroup title="Điểm hội viên" metrics={[
        ['M24','Điểm cộng trong kỳ',display(report.M24.earned)],
        ['M24','Điểm sử dụng trong kỳ',display(report.M24.spent)],
        ['M25','Điểm đang giữ tại thời điểm xem',display(report.M25)],
      ]} />
    </>}
  </main>;
}
