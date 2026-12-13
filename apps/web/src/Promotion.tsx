import { Drawer, Table, Alert, Button, Card, Form, Input, InputNumber, Radio, Select, Space, Switch, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { auth, getCrm, messageFor, writeCrm } from './api';
import { useSessionActivity } from './useSessionActivity';

type Campaign = { id:string; name:string; active:boolean; kind:'FIXED'|'PERCENT'; value:number; cap:number|null;
  minimum:number; channel:'ONLINE'|'POS'|'BOTH'; startsAt:string; endsAt:string; memberLimit:number };
type CampaignForm = Omit<Campaign,'id'>;
type Preview = { subtotal:number; offers:{campaignId:string;name:string;discount:number}[] };
type Product = { id:string; sku:string; name:string };
type Member = { id:string; memberCode:string; name:string };
const required = [{ required:true,message:'Vui lòng điền trường này.' }];
const money = (value:number) => new Intl.NumberFormat('vi-VN',{ style:'currency',currency:'VND' }).format(value);
const kinds = [{value:'FIXED',label:'Số tiền cố định'},{value:'PERCENT',label:'Phần trăm'}];
const channels = [{value:'BOTH',label:'Cả hai kênh'},{value:'ONLINE',label:'Trực tuyến'},{value:'POS',label:'Tại quầy'}];
function localTime(value:string) {
  const date = new Date(value);
  return new Date(date.valueOf()-date.getTimezoneOffset()*60000).toISOString().slice(0,19);
}

function Layout({title,role,children}:{title:string;role:string;children:React.ReactNode}) {
  return <main className="workspace">
    <header className="workspace-header"><Link to={'/khu-vuc/'+role} style={{color:'white'}}>Supermarket CRM</Link></header>
    <section className="workspace-content"><h1>{title}</h1>{children}</section>
  </main>;
}

function useOperation() {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  async function run(action:()=>Promise<void>, message='') {
    setError(''); setNotice(''); setBusy(true);
    try { await action(); setNotice(message); }
    catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  return {busy,run,feedback:<>{error && <Alert showIcon type="error" title={error}/>}
    {notice && <Alert showIcon type="success" title={notice}/>}</>};
}

export function Campaigns() {
  const [list,setList] = useState<Campaign[]>();
  const [filter,setFilter] = useState('');
  const [editing,setEditing] = useState<Campaign|'new'>();
  const [form] = Form.useForm<CampaignForm>();
  const kind = Form.useWatch('kind',form);
  const operation = useOperation();
  useSessionActivity(Boolean(list),'/noi-bo/dang-nhap');
  async function load() { setList(await getCrm('/promotions')); }
  useEffect(() => { void operation.run(load); },[]);

  function edit(value:Campaign|'new') {
    setEditing(value);
    form.resetFields();
    if (value === 'new') form.setFieldsValue({active:false,kind:'FIXED',minimum:0,channel:'BOTH',memberLimit:1});
    else form.setFieldsValue({...value,value:value.kind === 'PERCENT' ? value.value/100 : value.value,
      startsAt:localTime(value.startsAt),endsAt:localTime(value.endsAt)});
  }

  function save(values:CampaignForm) {
    const id = editing && editing !== 'new' ? editing.id : undefined;
    return operation.run(async () => {
      const input = {...values,value:values.kind === 'PERCENT' ? Math.round(values.value*100) : values.value,
        cap:values.kind === 'PERCENT' ? values.cap : null,
        startsAt:new Date(values.startsAt).toISOString(),endsAt:new Date(values.endsAt).toISOString()};
      await writeCrm(id ? 'PATCH' : 'POST','/promotions'+(id ? '/'+id : ''),input);
      await load(); setEditing(undefined);
    },'Đã lưu chương trình.');
  }

  function toggle(row:Campaign) {
    return operation.run(async () => {
      const {id,...values} = row;
      await writeCrm('PATCH','/promotions/'+id,{...values,active:!row.active});
      await load(); setEditing(undefined);
    },'Đã cập nhật trạng thái.');
  }

  return <Layout title="Quản lý khuyến mãi" role="SUPPORT_MANAGER">
    {operation.feedback}
    {list && <>
      <div className="workspace-toolbar"><Input.Search aria-label="Lọc chương trình" placeholder="Tên chương trình"
        value={filter} onChange={event => setFilter(event.target.value)} allowClear />
        <Button type="primary" onClick={() => edit('new')}>Thêm chương trình</Button></div>
      {!list.length && <p>Chưa có chương trình.</p>}
      {editing && <Drawer open title={editing==='new' ? 'Chương trình mới' : 'Sửa chương trình'} width="min(600px, 100vw)"
        onClose={() => setEditing(undefined)} closable={!operation.busy} keyboard={!operation.busy} maskClosable={!operation.busy}>
        <Form layout="vertical" form={form} onFinish={save}>
          <Form.Item label="Tên chương trình" name="name" rules={required}><Input /></Form.Item>
          <Form.Item label="Loại giảm" name="kind" rules={required}><Select options={kinds} /></Form.Item>
          <Form.Item label={kind==='PERCENT'?'Phần trăm giảm':'Mức giảm cố định (VNĐ)'} name="value" rules={required}>
            <InputNumber min={kind==='PERCENT'?0.01:1} max={kind==='PERCENT'?100:undefined} precision={kind==='PERCENT'?2:0} />
          </Form.Item>
          {kind==='PERCENT' && <Form.Item label="Trần giảm (VNĐ)" name="cap" rules={required}>
            <InputNumber min={1} precision={0} />
          </Form.Item>}
          <Form.Item label="Tiền hàng tối thiểu (VNĐ)" name="minimum" rules={required}><InputNumber min={0} precision={0} /></Form.Item>
          <Form.Item label="Kênh" name="channel" rules={required}><Select options={channels} /></Form.Item>
          <Form.Item label="Bắt đầu" name="startsAt" rules={required}><Input type="datetime-local" step={1} /></Form.Item>
          <Form.Item label="Kết thúc" name="endsAt" rules={required}><Input type="datetime-local" step={1} /></Form.Item>
          <Form.Item label="Lượt mỗi hội viên" name="memberLimit" rules={required}><InputNumber min={1} precision={0} /></Form.Item>
          <Form.Item label="Kích hoạt chương trình" name="active" valuePropName="checked"><Switch /></Form.Item>
          <Space><Button htmlType="submit" type="primary" loading={operation.busy}>Lưu chương trình</Button>
            <Button onClick={() => setEditing(undefined)}>Hủy</Button></Space>
        </Form>
      </Drawer>}
      <Table className="directory-table" rowKey="id" dataSource={list.filter(row => row.name.toLocaleLowerCase('vi-VN').includes(filter.trim().toLocaleLowerCase('vi-VN')))} pagination={{ pageSize: 10 }}
        scroll={{ x: 820 }} columns={[
          { title: 'Chương trình', dataIndex: 'name', render: name => <strong>{name}</strong> },
          { title: 'Trạng thái', render: (_, row) => <Tag color={row.active ? 'green' : 'default'}>{row.active ? 'Đã kích hoạt' : 'Đã ngừng'}</Tag> },
          { title: 'Mức giảm', render: (_, row) => row.kind === 'FIXED' ? money(row.value) : row.value / 100 + '% · trần ' + money(row.cap!) },
          { title: 'Điều kiện', render: (_, row) => <>{channels.find(item => item.value === row.channel)?.label}<br />Tối thiểu {money(row.minimum)} · {row.memberLimit} lượt/hội viên</> },
          { title: 'Thao tác', render: (_, row) => <Space wrap><Button onClick={() => edit(row)}>Sửa chương trình</Button>
            <Button onClick={() => void toggle(row)} disabled={operation.busy}>{row.active ? 'Ngừng chương trình' : 'Kích hoạt'}</Button></Space> },
        ]} />
    </>}
  </Layout>;
}

export function PromotionPreview() {
  const [role,setRole] = useState('');
  const [products,setProducts] = useState<Product[]>();
  const [memberSearch,setMemberSearch] = useState('');
  const [members,setMembers] = useState<Member[]>([]);
  const [preview,setPreview] = useState<Preview>();
  const [selected,setSelected] = useState<string>();
  const operation = useOperation();
  useSessionActivity(Boolean(products),role==='CUSTOMER'?'/dang-nhap':'/noi-bo/dang-nhap');
  useEffect(() => {
    void operation.run(async () => {
      const actor = await auth.me();
      if (!['CUSTOMER','CASHIER'].includes(actor.role)) throw new Error('Invalid role');
      const available = await getCrm<Product[]>('/catalog/products');
      setRole(actor.role); setProducts(available);
    });
  },[]);

  return <Layout title="Kiểm tra ưu đãi" role={role || 'CUSTOMER'}>
    {operation.feedback}
    {products && <>
      {role==='CASHIER' && <Space wrap>
        <Input aria-label="Mã, tên hoặc số điện thoại" value={memberSearch} onChange={event=>setMemberSearch(event.target.value)}/>
        <Button onClick={() => void operation.run(async () =>
          setMembers(await getCrm('/members/search',{q:memberSearch})))}>Tìm hội viên</Button>
      </Space>}
      <Form layout="vertical" initialValues={{lines:[{quantity:1}]}}
        onValuesChange={() => { setPreview(undefined);setSelected(undefined); }} onFinish={values => {
        setPreview(undefined); setSelected(undefined);
        return operation.run(async () => setPreview(await writeCrm<Preview>('POST','/promotions/preview',values)));
      }}>
        {role==='CASHIER' && <Form.Item label="Hội viên (bỏ trống nếu khách vãng lai)" name="memberId">
          <Select allowClear options={members.map(item=>({value:item.id,label:item.memberCode+' · '+item.name}))} />
        </Form.Item>}
        <Form.List name="lines">
          {(rows,{add,remove}) => <>
            {rows.map((row,index) => <Space key={row.key} wrap align="start">
              <Form.Item label={'Sản phẩm '+(index+1)} name={[row.name,'productId']} rules={required}>
                <Select showSearch optionFilterProp="label" style={{minWidth:185}}
                  options={products.map(item=>({value:item.id,label:item.sku+' · '+item.name}))} />
              </Form.Item>
              <Form.Item label={'Số lượng '+(index+1)} name={[row.name,'quantity']} rules={required}>
                <InputNumber min={1} max={10000} precision={0}/>
              </Form.Item>
              {rows.length>1 && <Button onClick={() => remove(row.name)}>Bỏ sản phẩm</Button>}
            </Space>)}
            <Space wrap><Button onClick={() => add({quantity:1})} disabled={rows.length>=50}>Thêm sản phẩm</Button>
              <Button type="primary" htmlType="submit" loading={operation.busy}>Xem ưu đãi</Button></Space>
          </>}
        </Form.List>
      </Form>
      {preview && <Card title="Ưu đãi dự kiến" style={{marginTop:16}}>
        <p>Tiền hàng: {money(preview.subtotal)}</p>
        {!preview.offers.length ? <p>Không có ưu đãi phù hợp.</p> :
          <Radio.Group value={selected} onChange={event => setSelected(event.target.value)}
            options={preview.offers.map(offer=>({value:offer.campaignId,label:offer.name+' · giảm '+money(offer.discount)}))} />}
      </Card>}
    </>}
  </Layout>;
}
