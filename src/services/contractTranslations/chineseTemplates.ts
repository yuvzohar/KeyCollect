import { ContractDetails, getCurrencySymbol, getCountryName } from './types';

export function getChineseSaleTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('zh', d.currency);
  const price = d.priceOrRent || '__________________';
  const deposit = d.depositAmount || '__________________';
  const seller = d.sellerOrLandlordName || '__________________________________';
  const sellerId = d.sellerOrLandlordId || '____________________';
  const sellerAddress = d.propertyAddress || '__________________________________';
  const buyer = d.buyerOrTenantName || '__________________________________';
  const buyerId = d.buyerOrTenantId || '____________________';
  const buyerAddress = d.country || '__________________________________';
  const address = d.propertyAddress || '__________________________________';
  const unit = d.unitNumber || '____';
  const floor = d.floorNumber || '____';
  const building = d.buildingName || d.propertyName || '____________________';
  const area = d.surfaceArea || '____';
  const country = getCountryName(d.country || 'China', 'zh');
  const closing = d.closingDate || '__________________';
  const dateStr = new Date().toLocaleDateString('zh-CN');

  return `住宅不动产买卖与转让合同
标准通用法律示范文本 — 使用前须经当地专业执业律师审核。

1. 合同当事人
本住宅买卖合同（以下简称“本合同”）于 ${dateStr} 由以下双方订立：
卖方：法定全名：${seller}，身份证/护照号码：${sellerId}，注册地址：${sellerAddress}，联系电话：________，电子邮箱：________
买方：法定全名：${buyer}，身份证/护照号码：${buyerId}，注册地址：${buyerAddress}，联系电话：________，电子邮箱：________
卖方和买方单称“一方”，合称“双方”。

2. 买卖标的
2.1 卖方同意出售，买方同意购买本合同所述之住宅公寓物业（以下简称“该物业”），包括该物业所附带之全部法定所有权、附属设施、固定装修及附随权益。
2.2 本次买卖受本合同条款及 ${country} 现行适用法律法规之管辖。
2.3 本合同构成双方就该物业买卖之完整协议。

3. 物业基本情况
物业坐落位置：${address}。
产权证号 / 地籍登记编号：________；单元/房号：${unit}；楼栋名称：${building}；楼层：${floor}；建筑面积约：${area} 平方米；阳台面积：________ 平方米；车位编号：________；储藏室：________；共有部分产权份额：________。

4. 购房总价及支付方式
4.1 购房总价款：${price} ${currency}。
4.2 定金 / 首付款：${deposit} ${currency}，于签署本合同时支付至指定托管账户。尾款：${price} ${currency}之剩余款项，于交割过户日（${closing}）付清。
4.3 所有付款均须通过银行转账汇入指定之公证或监管账户。

5. 产权状况与卖方保证
5.1 卖方保证对该物业拥有完全合法的处分权与所有权，物业不存在未披露的抵押、司法查封、质押、优先购买权或第三方权利负担。
5.2 卖方负责配合在过户日前注销原有一切抵押担保登记。

6. 交割、交付与产权过户
6.1 过户交割定于 ${closing} 办理。
6.2 卖方须将腾空完好、附带全部钥匙及门禁权限的房屋交付买方占有。

7. 适用法律与争议解决
本合同适用 ${country} 法律。因本合同引起的任何争议应友好协商解决；协商不成的，提交物业所在地主管法院裁判。

8. 签署确认

卖方签署：
姓名：${seller}
签字/盖章：_______________________________________
日期：${dateStr}

买方签署：
姓名：${buyer}
签字/盖章：_______________________________________
日期：${dateStr}

公证处 / 见证人：
公证员姓名：___________________________________________
印鉴 / 签署：__________________________________
日期：____________________________________________

附件：
附件一：不动产登记及产权证明文件
附件二：随附家具家电及附属设施清单
附件三：付款进度及银行账户明细`;
}

export function getChineseRentalTemplate(d: ContractDetails): string {
  const currency = getCurrencySymbol('zh', d.currency);
  const rent = d.priceOrRent || '__________________';
  const deposit = d.depositAmount || '__________________';
  const landlord = d.sellerOrLandlordName || '__________________________________';
  const landlordId = d.sellerOrLandlordId || '____________________';
  const landlordAddress = d.propertyAddress || '__________________________________';
  const tenant = d.buyerOrTenantName || '__________________________________';
  const tenantId = d.buyerOrTenantId || '____________________';
  const tenantAddress = d.country || '__________________________________';
  const address = d.propertyAddress || '__________________________________';
  const unit = d.unitNumber || '____';
  const floor = d.floorNumber || '____';
  const area = d.surfaceArea || '____';
  const country = getCountryName(d.country || 'China', 'zh');
  const startDate = d.leaseStartDate || '__________________';
  const endDate = d.leaseEndDate || '__________________';
  const dateStr = new Date().toLocaleDateString('zh-CN');

  return `住宅房屋租赁合同
依照 ${country} 相关法律法规订立之标准房屋租赁合同。

1. 租赁当事人
出租方（甲方）：${landlord}，身份证/护照号：${landlordId}，地址：${landlordAddress}。
承租方（乙方）：${tenant}，身份证/护照号：${tenantId}，地址：${tenantAddress}。

2. 租赁房屋情况
房屋坐落：${address}。
房号：${unit} | 楼层：${floor} | 建筑面积：${area} 平方米。

3. 租赁期限
租赁期自 ${startDate} 起至 ${endDate} 止。

4. 租金及押金
4.1 月租金为：${rent} ${currency}。租金每月按期支付。
4.2 履约保证金（押金）：${deposit} ${currency}。租赁期满无违约并结清水电费用后全额无息退还。

5. 房屋使用及维修
乙方不得擅自改变房屋用途或转租。甲方负责房屋主体结构及主要设施的正常维修维护。

6. 签署

出租方（甲方）：
姓名：${landlord}
签字：_______________________________________
日期：${dateStr}

承租方（乙方）：
姓名：${tenant}
签字：_______________________________________
日期：${dateStr}`;
}
