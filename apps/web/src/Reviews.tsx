import { Table, Alert, Button, Card, Form, Input, Radio, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getCrm, messageFor, writeCrm } from './api';

type Kind = 'orders' | 'tickets';
type Review = { stars: number; comment: string | null; createdAt: string };
type OwnReview = { id: string; deadline: string | null; eligible: boolean; review: Review | null };
type InternalReview = Review & { id: string; subject: string | null; channel: 'ONLINE' | 'POS' | null };
const at = (value: string) => new Date(value).toLocaleString('vi-VN');
const stars = [1, 2, 3, 4, 5].map(value => ({ label: value + ' sao', value }));

export function ReviewPanel({ kind, id }: { kind: Kind; id: string }) {
  const [record, setRecord] = useState<OwnReview>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const url = '/reviews/own/' + kind + '/' + id;

  useEffect(() => {
    const abort = new AbortController();
    setRecord(undefined);
    setError('');
    void getCrm<OwnReview>(url, undefined, abort.signal).then(setRecord).catch(cause => {
      if (!abort.signal.aborted) setError(messageFor(cause));
    });
    return () => abort.abort();
  }, [url]);

  async function send(values: { stars: number; comment?: string }) {
    setBusy(true);
    setError('');
    try {
      const review = await writeCrm<Review>('POST', url, values);
      setRecord(prior => prior && { ...prior, review, eligible: false });
    } catch (cause) {
      setError(messageFor(cause));
      await getCrm<OwnReview>(url).then(setRecord).catch(() => undefined);
    } finally {
      setBusy(false);
    }
  }

  return <Card title={kind === 'orders' ? 'Đánh giá đơn hàng' : 'Đánh giá hỗ trợ'} style={{ marginTop: 16 }}>
    {error && <Alert type="error" title={error} showIcon />}
    {!record && !error && <Spin aria-label="Đang tải đánh giá" />}
    {record?.review && <>
      <p>{record.review.stars} sao · {at(record.review.createdAt)}</p>
      {record.review.comment && <p style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{record.review.comment}</p>}
    </>}
    {record?.eligible && <>
      {record.deadline && <p>Hạn gửi · {at(record.deadline)}</p>}
      <Form key={id} layout="vertical" onFinish={send}>
        <Form.Item label="Số sao" name="stars" rules={[{ required: true }]}>
          <Radio.Group options={stars} />
        </Form.Item>
        <Form.Item label="Nhận xét (tùy chọn)" name="comment">
          <Input.TextArea maxLength={2000} showCount />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={busy}>Gửi đánh giá</Button>
      </Form>
    </>}
    {record && !record.eligible && !record.review &&
      <p>{record.deadline ? 'Đã hết hạn gửi đánh giá.' : 'Mục này chưa đủ điều kiện đánh giá.'}</p>}
  </Card>;
}

export function PosOrderReview() {
  const { id } = useParams();
  return <main className="workspace">
    <header className="workspace-header">Supermarket CRM</header>
    <section className="workspace-content">
      <Link to="/diem">Về lịch sử mua hàng</Link>
      <h1>Đơn tại quầy</h1>
      {id && <ReviewPanel key={id} kind="orders" id={id} />}
    </section>
  </main>;
}

export function InternalReviews() {
  const [kind, setKind] = useState<Kind>('orders');
  const [offset, setOffset] = useState(0);
  const [list, setList] = useState<InternalReview[]>();
  const [error, setError] = useState('');

  useEffect(() => {
    const abort = new AbortController();
    setList(undefined);
    setError('');
    void getCrm<InternalReview[]>('/reviews/internal/' + kind, { offset }, abort.signal).then(setList).catch(cause => {
      if (!abort.signal.aborted) setError(messageFor(cause));
    });
    return () => abort.abort();
  }, [kind, offset]);

  return <main className="workspace">
    <header className="workspace-header">Supermarket CRM</header>
    <section className="workspace-content">
      <Link to="/ho-tro">Về hỗ trợ khách hàng</Link>
      <h1>Phản hồi khách hàng</h1>
      <Radio.Group aria-label="Loại đánh giá" value={kind} onChange={event => {
        setList(undefined);
        setKind(event.target.value);
        setOffset(0);
      }} options={[{ label: 'Đánh giá đơn hàng', value: 'orders' }, { label: 'Đánh giá hỗ trợ', value: 'tickets' }]} />
      {error && <Alert type="error" title={error} showIcon />}
      {!list && !error && <Spin aria-label="Đang tải phản hồi" />}
      {list && <Table className="directory-table" rowKey="id" dataSource={list}
        pagination={false} scroll={{ x: 620 }} locale={{ emptyText: 'Chưa có đánh giá trong phạm vi của bạn.' }}
        columns={[
          { title: 'Đối tượng đánh giá', render: (_, row) => <strong>{row.subject ?? (row.channel === 'POS' ? 'Đơn tại quầy ' : 'Đơn online ') + row.id.slice(0, 8)}</strong> },
          { title: 'Điểm', render: (_, row) => row.stars + ' sao' },
          { title: 'Thời điểm', render: (_, row) => at(row.createdAt) },
          { title: 'Nhận xét', render: (_, row) => <span style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{row.comment ?? '—'}</span> },
        ]} />}
      <Space wrap style={{ marginTop: 16 }}>
        <Button disabled={offset === 0} onClick={() => setOffset(offset - 50)}>Trang trước</Button>
        <Button disabled={list?.length !== 50} onClick={() => setOffset(offset + 50)}>Trang sau</Button>
      </Space>
    </section>
  </main>;
}
