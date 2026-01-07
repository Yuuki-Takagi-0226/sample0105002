import React, { useState, useEffect } from 'react';
import {
  CheckCircleIcon,
  SearchIcon,
  RefreshIcon,
  LocationIcon,
  CloseIcon,
  CheckmarkIcon,
  EditIcon,
} from './icons';
import './OrderList.css';

import { orderDB, type Order, type DeliveryResponseType } from '../utils/db'; // Import from DB utility

// サンプルデータ (Initial seed only)
const initialOrderData: Record<number, Order> = {
  143: {
    no: 143,
    requester: '田中 太郎',
    company: '株式会社テックソリューション',
    orderDate: '2025/12/01',
    deliveryDate: '希望なし',
    deliveryAnswer: '未回答',
    status: 'pending',
    products: [
      { name: '4Kモニター', spec: '27インチ IPS', price: 45000, qty: 2, unit: '台' },
      { name: 'HDMIケーブル', spec: '2m プレミアム', price: 1200, qty: 2, unit: '本' }
    ],
    totalQty: 4,
    totalAmount: 92400
  },
  142: {
    no: 142,
    requester: '高木 悠希',
    company: '株式会社さくら企画',
    orderDate: '2025/11/27',
    deliveryDate: '2025/11/27',
    deliveryAnswer: '未回答',
    status: 'pending',
    products: [
      { name: '油性ボールペン', spec: '黒 0.7mm', price: 500, qty: 12, unit: '本' }
    ],
    totalQty: 12,
    totalAmount: 6000
  },
  141: {
    no: 141,
    requester: '高木 悠希',
    company: '株式会社さくら企画',
    orderDate: '2025/11/27',
    deliveryDate: '2025/11/27',
    deliveryAnswer: '未回答',
    status: 'pending',
    products: [
      { name: '油性ボールペン', spec: '黒 0.7mm', price: 500, qty: 1, unit: '本' }
    ],
    totalQty: 1,
    totalAmount: 500
  },
  140: {
    no: 140,
    requester: '高木 悠希',
    company: '株式会社さくら企画',
    orderDate: '2025/11/27',
    deliveryDate: '2025/11/27',
    deliveryAnswer: '未回答',
    status: 'pending',
    products: [
      { name: 'A4ノート', spec: '40枚', price: 180, qty: 1, unit: '冊', hopeDate: '2025/11/27' },
      { name: 'ゲルインクボールペン', spec: '青 0.5mm', price: 600, qty: 1, unit: '本', hopeDate: '2025/11/27' },
      { name: '油性ボールペン', spec: '黒 0.7mm', price: 500, qty: 1, unit: '本', hopeDate: '2025/11/27' },
      { name: '高さ調整デスク', spec: '120cm・電動昇降', price: 29800, qty: 1, unit: '台', hopeDate: '2025/11/27' },
      { name: 'メッシュオフィスチェア', spec: 'ブラック・昇降式', price: 15800, qty: 1, unit: '脚', hopeDate: '2025/11/27' }
    ],
    totalQty: 5,
    totalAmount: 46880
  },
  144: {
    no: 144,
    requester: '鈴木 一郎',
    company: 'メディカルサポート株式会社',
    orderDate: '2025/12/05',
    deliveryDate: '複数日', // 混在しているため
    deliveryAnswer: '未回答',
    status: 'pending',
    products: [
      { name: 'サージカルマスク', spec: '50枚入', price: 1500, qty: 10, unit: '箱', hopeDate: '2025/12/10' },
      { name: '除菌アルコール', spec: '500ml', price: 800, qty: 5, unit: '本', hopeDate: '希望なし' }
    ],
    totalQty: 15,
    totalAmount: 19000
  }
};

export const OrderList: React.FC = () => {
  const [orders, setOrders] = useState<Record<number, Order>>({}); // 初期値は空オブジェクトに変更
  // フィルタリング条件State
  const [filterNo, setFilterNo] = useState('');
  const [filterCompany, setFilterCompany] = useState('');
  const [filterRequester, setFilterRequester] = useState('');
  const [filterContent, setFilterContent] = useState('');

  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [currentOrderNo, setCurrentOrderNo] = useState<number | null>(null);

  
  // 納期回答モーダル用のローカル状態
  const [deliveryResponses, setDeliveryResponses] = useState<{
    [idx: number]: {
      type: DeliveryResponseType;
      date: string;
      comment: string;
    };
  }>({});

  const currentOrder = currentOrderNo ? orders[currentOrderNo] : null;

  // DBからデータ読み込み
  useEffect(() => {
    const loadData = async () => {
      try {
        await orderDB.seedData(initialOrderData); // seedDataを呼び出し、初期データをDBに投入（存在しない場合）
        const allOrders = await orderDB.getAllOrders(); // DBから全ての注文を取得
        const ordersRecord: Record<number, Order> = {};
        allOrders.forEach(o => {
          ordersRecord[o.no] = o;
        });
        setOrders(ordersRecord);
      } catch (err) {
        console.error('Failed to load orders from DB:', err);
      }
    };
    loadData();
  }, []);


  const openDeliveryModal = (orderNo: number) => {
    setCurrentOrderNo(orderNo);
    const order = orders[orderNo];
    // 回答状態を初期化
    const initialResponses: typeof deliveryResponses = {};
    order.products.forEach((p, idx) => {
      initialResponses[idx] = {
        type: p.deliveryResponse || '',
        date: p.deliveryDate || order.deliveryDate.replace(/\//g, '-'),
        comment: p.deliveryComment || ''
      };
    });
    setDeliveryResponses(initialResponses);
    setDeliveryModalOpen(true);
  };

  const closeDeliveryModal = () => {
    setDeliveryModalOpen(false);
    setCurrentOrderNo(null);
    setDeliveryResponses({});
  };



  const getRowClass = (type: DeliveryResponseType) => {
    switch (type) {
      case 'approve': return 'row-approved';
      case 'alternative':
      case 'unavailable':
      case 'consult': return 'row-consult';
      default: return '';
    }
  };

  // 回答タイプ変更
  const updateDeliveryResponse = (idx: number, type: DeliveryResponseType) => {
    setDeliveryResponses(prev => {
      const current = prev[idx] || { type: '', date: '', comment: '' };
      
      let newDate = '';
      if (type === 'approve') {
        const product = currentOrder?.products[idx];
        const hope = product?.hopeDate || currentOrder?.deliveryDate;
        if (hope && hope !== '希望なし') {
          newDate = hope.replace(/\//g, '-');
        }
      } else if (type === 'alternative') {
        newDate = ''; // 代替日・納期予定の場合は日付を空で初期化（回答者が入力）
      } else {
        // unavailable, consult -> date is empty
        newDate = '';
      }

      return {
        ...prev,
        [idx]: {
          ...current,
          type,
          date: newDate,
          // approveの場合、コメントも変更不可（クリアするかは要件次第だが、非アクティブなら見えないのでクリアが無難か。ここでは維持し、表示側で制御も可能だが、要件「コメントも非アクティブ」なので入力値は意味を持たない可能性が高い。クリアしておく）
          comment: type === 'approve' ? '' : current.comment
        }
      };
    });
  };

  // 日付変更
  const updateDeliveryDate = (idx: number, date: string) => {
    setDeliveryResponses(prev => ({
      ...prev,
      [idx]: { ...prev[idx], date }
    }));
  };

  // コメント変更
  const updateDeliveryComment = (idx: number, comment: string) => {
    setDeliveryResponses(prev => ({
      ...prev,
      [idx]: { ...prev[idx], comment }
    }));
  };

  // 一括設定
  const setBulkResponse = (type: DeliveryResponseType) => {
    if (!currentOrder) return;
    const newResponses: typeof deliveryResponses = {};
    currentOrder.products.forEach((p, idx) => {
      let newDate = '';
      if (type === 'approve') {
        const hope = p.hopeDate || currentOrder.deliveryDate;
        if (hope && hope !== '希望なし') {
          newDate = hope.replace(/\//g, '-');
        }
      }
      // 他のタイプの一括設定はボタン削除に伴い呼ばれない前提だが、念のためロジックは updateDeliveryResponse に準拠
      
      newResponses[idx] = {
        type,
        date: newDate,
        comment: type === 'approve' ? '' : (deliveryResponses[idx]?.comment || '')
      };
    });
    setDeliveryResponses(newResponses);
  };

  // クリア
  const clearAllResponses = () => {
    if (!currentOrder) return;
    const newResponses: typeof deliveryResponses = {};
    currentOrder.products.forEach((_, idx) => {
      newResponses[idx] = { type: '', date: '', comment: '' };
    });
    setDeliveryResponses(newResponses);
  };

  // 納期回答保存
  const saveDeliveryResponses = async () => {
    if (!currentOrderNo || !currentOrder) return;

    const updatedProducts = currentOrder.products.map((p, idx) => {
      const response = deliveryResponses[idx];
      if (!response?.type) {
        return p;
      }
      return {
        ...p,
        deliveryResponse: response.type,
        deliveryDate: response.date,
        deliveryComment: response.comment
      };
    });

    // ステータスの自動更新
    // 1. 一つでも相談（alternative(希望ありの場合), unavailable, consult）がある -> 相談 (consulting)
    // 2. 全て承認 (approve または alternative(希望なしの場合)) -> 全て承認 (approved)
    // 3. 上記以外（未回答が含まれる、かつ相談がない） -> 未回答 (pending)
    
    let newStatus: Order['status'] = 'pending';
    let newAnswer = '未回答';

    const hasConsulting = updatedProducts.some(p => {
      const response = p.deliveryResponse || '';
      if (['unavailable', 'consult'].includes(response)) return true;
      if (response === 'alternative') {
        // 希望日がある場合の代替日提案は「相談」
        // 希望日がない場合の納期予定入力は「承認」扱い
        const hope = p.hopeDate || (currentOrder.deliveryDate === '希望なし' ? '希望なし' : currentOrder.deliveryDate);
        return hope !== '希望なし';
      }
      return false;
    });

    const isAllResolved = updatedProducts.every(p => !!p.deliveryResponse);

    if (hasConsulting) {
      newStatus = 'consulting';
      newAnswer = '相談';
    } else if (isAllResolved) {
      newStatus = 'approved';
      newAnswer = '全て承認';
    } else {
      newStatus = 'pending';
      newAnswer = '未回答';
    }

    const updatedOrder: Order = {
      ...orders[currentOrderNo],
      products: updatedProducts,
      deliveryAnswer: newAnswer,
      status: newStatus
    };

    // DB更新
    await orderDB.updateOrder(updatedOrder);

    // ローカルState更新
    setOrders(prev => ({
      ...prev,
      [currentOrderNo]: updatedOrder
    }));

    closeDeliveryModal();
  };

  // 日付入力が必要（アクティブ）かどうか
  const isDateInputEnabled = (type: DeliveryResponseType) => {
    return type === 'alternative';
  };

  // コメント入力が必要（アクティブ）かどうか
  const isCommentInputEnabled = (type: DeliveryResponseType) => {
    // approve以外はアクティブ
    return type !== 'approve' && type !== '';
  };

  return (
    <main className="main-content">
      {/* ページヘッダー */}
      <div className="page-header">
        <div className="page-title">
          <CheckCircleIcon className="edit-icon" size={28} />
          <h1>受注一覧</h1>
        </div>
        <div className="breadcrumb">
          <LocationIcon className="breadcrumb-icon" size={16} />
          受注一覧
        </div>
      </div>

      {/* 検索エリア */}
      <div className="search-area">
        <div className="search-row">
          <div className="search-field">
            <label>伝票No</label>
            <input 
              type="text" 
              className="search-input" 
              placeholder="Noを入力" 
              value={filterNo}
              onChange={(e) => setFilterNo(e.target.value)}
            />
          </div>
          <div className="search-field">
            <label>会社名</label>
            <input 
              type="text" 
              className="search-input" 
              placeholder="会社名を入力" 
              value={filterCompany}
              onChange={(e) => setFilterCompany(e.target.value)}
            />
          </div>
          <div className="search-field">
            <label>担当者</label>
            <input 
              type="text" 
              className="search-input" 
              placeholder="すべて" 
              value={filterRequester}
              onChange={(e) => setFilterRequester(e.target.value)}
            />
          </div>
          <div className="search-field">
            <label>注文内容</label>
            <input 
              type="text" 
              className="search-input" 
              placeholder="すべて" 
              value={filterContent}
              onChange={(e) => setFilterContent(e.target.value)}
            />
          </div>
          <button className="search-btn">
            <SearchIcon className="small-icon" size={16} />
          </button>
        </div>
        <button className="clear-btn" onClick={() => {
          setFilterNo('');
          setFilterCompany('');
          setFilterRequester('');
          setFilterContent('');
        }}>
          <RefreshIcon className="small-icon" size={16} />
          条件クリア
        </button>
      </div>

      {/* フィルター行 */}
      <div className="filter-row">
        <div className="filter-select">
          <select>
            <option>降順</option>
            <option>昇順</option>
          </select>
        </div>
        <div className="filter-select">
          最大出力数：
          <select>
            <option>50</option>
            <option>100</option>
          </select>
        </div>
        <div className="results-info">
          <span>検索結果</span>
          <span className="results-count">{Object.keys(orders).length}件</span>
          <div className="pagination">
            <button>«</button>
            <button>‹</button>
            <span>1</span>
            <button>›</button>
            <button>»</button>
          </div>
        </div>
      </div>

      {/* データテーブル */}
      <div className="data-table">
        <div className="table-header">
          <div>伝票No</div>
          <div>会社名</div>
          <div>担当者</div>
          <div>受注日</div>
          <div>注文内容</div>
          <div>金額合計</div>
          <div>数量</div>
          <div>ステータス</div>
          <div>機能</div>
        </div>

        {Object.values(orders)
          .filter(order => {
            const matchNo = filterNo ? order.no.toString().includes(filterNo) : true;
            const matchCompany = filterCompany ? order.company.includes(filterCompany) : true;
            const matchRequester = filterRequester ? order.requester.includes(filterRequester) : true;
            const matchContent = filterContent ? order.products.some(p => p.name.includes(filterContent)) : true;
            return matchNo && matchCompany && matchRequester && matchContent;
          })
          .sort((a, b) => b.no - a.no)
          .map(order => (
          <div className="table-row" key={order.no} data-order={order.no}>
            <div className="order-no">{order.no}</div>
            <div className="company-cell">{order.company}</div>
            <div>
              <div className="requester">
                <span className="requester-name">{order.requester}</span>
              </div>
            </div>
            <div className="date-cell">{order.orderDate}</div>
            <div className="products-cell">
              <div className="product-list">
                {order.products.slice(0, 3).map((p, idx) => (
                  <span key={idx} className="product-tag-simple">
                     {p.name} × {p.qty}
                  </span>
                ))}
                {order.products.length > 3 && (
                  <span className="product-tag-simple product-more-text">
                    ほか +{order.products.length - 3}
                  </span>
                )}
              </div>
            </div>
            <div className="amount-cell">
              <span className="amount-value">¥{order.totalAmount.toLocaleString()}</span>
            </div>
            <div className="quantity-cell">
              <span className="quantity-value">{order.totalQty}点</span>
            </div>
            <div className="status-cell">
              <span className={`status-label status-${order.status}`}>
                {order.deliveryAnswer}
              </span>
            </div>
            <div className="actions-cell">
              <button className="action-btn btn-edit" title="納期回答" onClick={() => openDeliveryModal(order.no)}>
                <EditIcon size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>



      {/* 納期回答モーダル - テーブル形式 */}
      <div className={`modal-overlay ${deliveryModalOpen ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeDeliveryModal()}>
        <div className="modal modal-delivery">
          <div className="modal-header">
            <h2 className="modal-title">納期回答入力</h2>
            <button className="close-btn" onClick={closeDeliveryModal}>
              <CloseIcon size={16} />
            </button>
          </div>
          
          <div className="modal-body delivery-body">
            {currentOrder && (
              <>
                {/* 受注情報 */}
                <div className="order-info">
                  <div className="order-info-row">
                    <span className="order-no-badge">受注No. {currentOrder.no}</span>
                    <span className="company-name">{currentOrder.company}</span>
                  </div>
                  <div className="order-meta">
                    <div className="order-meta-item">
                      <span className="order-meta-label">担当者</span>
                      <span className="order-meta-value">{currentOrder.requester.split(' ')[0]} 様</span>
                    </div>
                    <div className="order-meta-item">
                      <span className="order-meta-label">納品希望日</span>
                      <span className="order-meta-value highlight">{currentOrder.deliveryDate}</span>
                    </div>
                  </div>
                </div>

                {/* 一括操作 & 凡例 */}
                <div className="bulk-container">
                  <div className="bulk-actions">
                    <span className="bulk-label">一括設定：</span>
                    {/* 商品の中に一つでも希望あり（hopeDateがある/希望なしでない）があれば承認ボタンを表示 */}
                    {currentOrder.products.some(p => p.hopeDate && p.hopeDate !== '希望なし') && (
                      <button className="bulk-btn" onClick={() => setBulkResponse('approve')}>全て希望通り承認</button>
                    )}
                    <button className="bulk-btn" onClick={clearAllResponses}>クリア</button>
                  </div>

                  <div className="status-legend">
                    <div className="legend-item">
                      <span className="legend-icon type-approve"><CheckmarkIcon size={12} /></span>
                      <span className="legend-text">承認済</span>
                    </div>
                    <div className="legend-item">
                      <span className="legend-icon type-consult"><CheckmarkIcon size={12} /></span>
                      <span className="legend-text">相談</span>
                    </div>
                  </div>
                </div>

                {/* 商品別納期回答テーブル */}
                <div className="delivery-table-container">
                  <table className="delivery-table">
                    <thead>
                      <tr>
                        <th className="col-product">商品</th>
                        <th className="col-qty">数量</th>
                        <th className="col-hope">納品希望日</th>
                        {/* 注文内に希望ありがひとつでもあれば、4カラムモード。すべて希望なしなら3カラムモード */}
                        {currentOrder.products.some(p => p.hopeDate && p.hopeDate !== '希望なし') ? (
                          <>
                            <th className="col-radio">希望通り承認<br/><small>（納期予定）</small></th>
                            <th className="col-radio">代替日を提案<br/><small>（相談）</small></th>
                          </>
                        ) : (
                          <th className="col-radio">納期予定</th>
                        )}
                        <th className="col-radio">対応不可<br/><small>（目処が立たない）</small></th>
                        <th className="col-radio">要相談<br/><small>（その他）</small></th>
                        <th className="col-date">納期日</th>
                        <th className="col-comment">コメント</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentOrder.products.map((p, idx) => {
                        const response = deliveryResponses[idx] || { type: '', date: '', comment: '' };
                        // 商品個別の希望日を見る。なければオーダーレベル（後方互換）、それもなければ希望なし扱い
                        const productHopeDate = p.hopeDate || (currentOrder.deliveryDate === '希望なし' ? '希望なし' : currentOrder.deliveryDate);
                        const hasProductHope = productHopeDate !== '希望なし';

                        // テーブル全体として「希望あり」モード（4列）かどうか
                        const isTableHopeMode = currentOrder.products.some(prod => (prod.hopeDate || currentOrder.deliveryDate) !== '希望なし');
                        
                        return (
                          <tr key={idx} className={getRowClass(response.type)}>
                            <td className="col-product">
                              <div className="product-cell">
                                <span className="product-cell-index">{idx + 1}</span>
                                <div className="product-cell-info">
                                  <span className="product-cell-name">{p.name}</span>
                                  <span className="product-cell-spec">{p.spec}</span>
                                </div>
                              </div>
                            </td>
                            <td className="col-qty" style={{ textAlign: 'center' }}>
                                {p.qty}{p.unit}
                              </td>
                            <td>
                              <div className="hope-date-cell">
                                <span className={`hope-badge ${hasProductHope ? 'has-hope' : 'no-hope'}`}>
                                  {hasProductHope ? '希望あり' : '希望なし'}
                                </span>
                                {hasProductHope && <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>{productHopeDate}</span>}
                              </div>
                            </td>
                            {(() => {
                              // テーブルが4列モードの場合
                              if (isTableHopeMode) {
                                return (
                                  <>
                                    <td className="radio-cell">
                                      {/* 希望がある商品: 承認ボタン */}
                                      {hasProductHope && (
                                        <>
                                          <input
                                            type="radio"
                                            name={`response-${idx}`}
                                            id={`approve-${idx}`}
                                            value="approve"
                                            className="radio-check type-approve"
                                            checked={response.type === 'approve'}
                                            onChange={() => updateDeliveryResponse(idx, 'approve')}
                                          />
                                          <label htmlFor={`approve-${idx}`} className="radio-label">
                                            <CheckmarkIcon size={16} />
                                          </label>
                                        </>
                                      )}
                                      {/* 希望がない商品: 納期予定(alternative)ボタンをここに配置 */}
                                      {!hasProductHope && (
                                        <>
                                          <input
                                            type="radio"
                                            name={`response-${idx}`}
                                            id={`alternative-${idx}`}
                                            value="alternative"
                                            className="radio-check type-approve" // 見た目は承認(緑)
                                            checked={response.type === 'alternative'}
                                            onChange={() => updateDeliveryResponse(idx, 'alternative')}
                                          />
                                          <label htmlFor={`alternative-${idx}`} className="radio-label">
                                            <CheckmarkIcon size={16} />
                                          </label>
                                        </>
                                      )}
                                    </td>
                                    {/* 2列目: 代替日 */}
                                    <td className="radio-cell">
                                      {/* 希望がある商品のみここに代替日(alternative)を表示 */}
                                      {hasProductHope ? (
                                        <>
                                          <input
                                            type="radio"
                                            name={`response-${idx}`}
                                            id={`alternative-${idx}`}
                                            value="alternative"
                                            className="radio-check type-alternative"
                                            checked={response.type === 'alternative'}
                                            onChange={() => updateDeliveryResponse(idx, 'alternative')}
                                          />
                                          <label htmlFor={`alternative-${idx}`} className="radio-label">
                                            <CheckmarkIcon size={16} />
                                          </label>
                                        </>
                                      ) : (
                                        // 希望がない商品はここは空
                                        <></>
                                      )}
                                    </td>
                                  </>
                                );
                              } else {
                                // テーブルが3列モード（全て希望なし）の場合
                                // 承認列はなく、納期予定(alternative)から始まる
                                return (
                                  <td className="radio-cell">
                                    <input
                                      type="radio"
                                      name={`response-${idx}`}
                                      id={`alternative-${idx}`}
                                      value="alternative"
                                      className="radio-check type-approve" // 見た目は承認(緑)。データとしてはalternative(納期入力あり)
                                      checked={response.type === 'alternative'}
                                      onChange={() => updateDeliveryResponse(idx, 'alternative')}
                                    />
                                    <label htmlFor={`alternative-${idx}`} className="radio-label">
                                      <CheckmarkIcon size={16} />
                                    </label>
                                  </td>
                                );
                              }
                            })()}

                            {/* 共通: 対応不可・要相談 */}
                            {['unavailable', 'consult'].map((type) => (
                              <td key={type} className="radio-cell">
                                <input
                                  type="radio"
                                  name={`response-${idx}`}
                                  id={`${type}-${idx}`}
                                  value={type}
                                  className={`radio-check type-${type}`}
                                  checked={response.type === (type as DeliveryResponseType)}
                                  onChange={() => updateDeliveryResponse(idx, type as DeliveryResponseType)}
                                />
                                <label htmlFor={`${type}-${idx}`} className="radio-label">
                                  <CheckmarkIcon size={16} />
                                </label>
                              </td>
                            ))}

                            <td>
                              <input
                                type="date"
                                className="date-input-cell"
                                value={response.date}
                                onChange={(e) => updateDeliveryDate(idx, e.target.value)}
                                disabled={!isDateInputEnabled(response.type)}
                              />
                            </td>
                            <td>
                              <textarea
                                className="comment-input-cell"
                                placeholder="コメント"
                                value={response.comment}
                                onChange={(e) => {
                                  updateDeliveryComment(idx, e.target.value);
                                  e.target.style.height = 'auto';
                                  e.target.style.height = `${e.target.scrollHeight}px`;
                                }}
                                disabled={!isCommentInputEnabled(response.type)}
                                maxLength={500}
                                style={{ overflow: 'hidden', minHeight: '36px' }}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>


              </>
            )}
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={closeDeliveryModal}>キャンセル</button>
            <button className="btn btn-primary" onClick={saveDeliveryResponses}>保存</button>
          </div>
        </div>
      </div>
    </main>
  );
};
