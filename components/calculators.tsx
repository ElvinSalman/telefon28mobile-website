"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useText, money } from './hooks';
import { useInventory } from './inventory';
import { WhatsAppLink } from './whatsapp-link';
import { Trade } from './owner-public';
import { Autocomplete } from './autocomplete';
import { creditEstimate, tradeDifference, type Valuation, type CreditTerm } from '@/lib/calculators';
import { modelStorageRecords, searchTradeModels, tradeModels } from '@/lib/trade-options';
import { normalizeSearch, storageKey } from '@/lib/selection-options';

function useConfigurations() {
  const [data, setData] = useState<{ valuations: Valuation[]; terms: CreditTerm[] }>({ valuations: [], terms: [] });
  const [loading, setLoading] = useState(true), [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      try {
        const response = await fetch('/api/calculators', { cache: 'no-store' });
        if (!response.ok) throw Error();
        const value = await response.json();
        if (alive) {
          // Public RLS already enforces eligibility; also avoid rendering inactive
          // records if the data source is refreshed or mocked by a client test.
          setData({ valuations: value.valuations.filter((v: Valuation) => v.active), terms: value.terms.filter((v: CreditTerm) => v.active) });
          setError(false);
        }
      } catch {
        if (alive) { setError(true); setData({ valuations: [], terms: [] }); }
      } finally { if (alive) setLoading(false); }
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 30000);
    return () => { alive = false; clearInterval(timer); };
  }, []);
  return { ...data, loading, error };
}

export function TradeCalculator() {
  const { t } = useText();
  const { products, whatsapp } = useInventory();
  const { valuations, loading, error } = useConfigurations();
  const [manual, setManual] = useState(false);
  const [modelKey, setModelKey] = useState(''), [search, setSearch] = useState(''), [valueId, setValueId] = useState(''), [productId, setProductId] = useState(''), [productSearch, setProductSearch] = useState('');
  const groups = tradeModels(valuations);
  const selectedModel = groups.find(group => group.key === modelKey);
  const capacities = modelStorageRecords(selectedModel);
  // Derive valuation only from this model's eligible, currently displayed options.
  const valuation = capacities.find(record => record.id === valueId);
  const phones = products.filter(product => product.category === 'phone');
  const product = phones.find(product => product.id === productId);
  const difference = valuation && product ? tradeDifference(product.price, valuation.value) : null;
  const suggestions = searchTradeModels(groups, search).map(group => ({ value: group.key, label: group.label }));

  return <section className="wrap inner calculator">
    <div className="calculatorIntro"><span className="kicker">Telefon28Mobile</span><h1>{t('tradeHeadline')}</h1><p>{t('tradeSubtitle')}</p><div className="tradeSteps"><span>01 · {t('oldPhone')}</span><span>02 · {t('valuation')}</span><span>03 · {t('newPhone')}</span></div></div>
    {(loading || groups.length > 0) && <div className="calculatorGrid"><div>
      <section className="box calculatorStep"><h2>01 · {t('oldPhone')}</h2>
        <Autocomplete label={t('model')} placeholder={t('tradeModelSearch')} value={search} options={suggestions} filterOptions={false} loading={loading} loadingText={t('configLoading')} emptyText={t('tradeNoModels')}
          onChange={value => { setSearch(value); setModelKey(''); setValueId(''); }}
          onSelect={option => {
            const next = groups.find(group => group.key === option.value);
            if (!next) return;
            const nextCapacities = modelStorageRecords(next);
            const preserved = valuation && nextCapacities.find(record => storageKey(record.storage) === storageKey(valuation.storage));
            setSearch(option.label); setModelKey(option.value);
            setValueId(preserved?.id || (nextCapacities.length === 1 ? nextCapacities[0].id : ''));
          }} />
        {modelKey && !selectedModel && <p role="status">{t('estimateChanged')}</p>}
      </section>
      {selectedModel && <section className="box calculatorStep"><h2>02 · {t('storage')}</h2><div className="storageChoices" role="group" aria-label={t('storage')}>
        {capacities.map(record => <button type="button" key={record.id} aria-pressed={valuation?.id === record.id} onClick={() => setValueId(record.id)}><strong>{record.storage}</strong><span>{t('upTo')} {money(record.value)}</span></button>)}
      </div>{!capacities.length && <p role="status">{t('tradeModelUnavailable')}</p>}</section>}
      {valuation && <section className="box calculatorStep"><h2>03 · {t('newPhone')}</h2><label>{t('search')}<input value={productSearch} onChange={event => setProductSearch(event.target.value)} /></label><label>{t('newPhone')}<select value={productId} onChange={event => setProductId(event.target.value)}><option value="">{t('choose')}</option>{phones.filter(phone => normalizeSearch(`${phone.name} ${phone.storage} ${phone.color}`).includes(normalizeSearch(productSearch))).map(phone => <option key={phone.id} value={phone.id}>{phone.name} · {phone.storage} · {money(phone.price)}</option>)}</select></label></section>}
    </div><aside className="box calculatorSummary"><h2>{t('estimateSummary')}</h2>{valuation ? <><p>{valuation.brand} {valuation.model} · {valuation.storage}</p><p>{t('valuation')}: {t('upTo')} <strong>{money(valuation.value)}</strong></p></> : <p>{t('choose')}</p>}
      {product && valuation && <>{product.images?.[0] && <Image unoptimized src={product.images[0].url} alt={product.name} width={240} height={180} />}<h3>{product.name} · {product.storage}</h3><p>{money(product.price)}</p><div className="paymentTotal"><small>{t('additionalPayment')}</small><strong>{money(difference!)}</strong></div>{valuation.value > product.price && <p>{t('noRefund')}</p>}</>}
      <small>{t('tradeEstimateNotice')}</small></aside></div>}
    {!loading && !groups.length && <div className="box polishedEmpty"><h3>{t(error ? 'serviceUnavailable' : 'tradeNoValues')}</h3><p>{t('manualTradeHelp')}</p><WhatsAppLink className="button primary" href={'https://wa.me/' + whatsapp}>{t('inquire')}</WhatsAppLink></div>}
    {valuation && product ? <Trade key={valuation.id + ':' + product.id} inline selection={{ valuation, product, difference: difference! }} /> : <div className="manualTrade"><button className="button outline" onClick={() => setManual(!manual)} aria-expanded={manual}>{t('manualTrade')}</button>{manual && <Trade inline />}</div>}
  </section>;
}

export function CreditCalculator() {
  const { t, locale, link } = useText();
  const { products, whatsapp } = useInventory();
  const params = useSearchParams();
  const product = products.find(product => product.slug === params.get('product'));
  const { terms, loading, error } = useConfigurations();
  const [input, setInput] = useState(''), [id, setId] = useState('');
  const price = product?.price ?? Number(input);
  const term = terms.find(term => term.id === id);
  const estimate = term ? creditEstimate(price, term) : null;
  const message = [t('credit'), product?.name || '', t('sellingPrice') + ': ' + money(price), term ? term.months + ' ' + t('months') : '', estimate ? t('monthlyPayment') + ': ' + money(estimate.monthly) + ' · ' + t('totalRepayment') + ': ' + money(estimate.total) : '', t('creditDisclaimer')].filter(Boolean).join('\n');
  if (loading || error || !terms.length) return <section className="wrap inner calculator"><div className="calculatorIntro"><span className="kicker">Telefon28Mobile</span><h1>{t('credit')}</h1></div><div className="box polishedEmpty"><h3>{t(loading ? 'configLoading' : error ? 'serviceUnavailable' : 'creditNoTerms')}</h3><p>{t('creditEmptyHelp')}</p>{!loading && <WhatsAppLink className="button primary" href={'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(t('credit'))}>{t('inquire')}</WhatsAppLink>}</div></section>;
  return <section className="wrap inner calculator"><div className="calculatorIntro"><span className="kicker">Telefon28Mobile</span><h1>{t('credit')}</h1><p>{t('creditDisclaimer')}</p></div><div className="calculatorGrid"><div className="box calculatorStep">{product && <h2>{product.name}</h2>}<label>{t('sellingPrice')}<input type="number" min="0.01" step="0.01" max="999999999" value={product ? product.price : input} readOnly={!!product} onChange={event => setInput(event.target.value)} /></label>{params.get('product') && !product && <p>{t('catalogEmpty')}</p>}
    <fieldset className="termOptions"><legend>{t('months')}</legend>{terms.map(term => <button type="button" key={term.id} aria-pressed={id === term.id} onClick={() => setId(term.id)}><strong>{term.months} {t('months')}</strong></button>)}</fieldset>{term && <p>{term.conditions[locale] || term.conditions.az}</p>}</div><aside className="box calculatorSummary"><h2>{t('estimateSummary')}</h2>{estimate && term ? <><div className="paymentTotal"><small>{t('monthlyPayment')}</small><strong>{money(estimate.monthly)}</strong></div><p>{t('totalRepayment')}: {money(estimate.total)}</p><small>{t('roundingNotice')}</small><WhatsAppLink className="button primary" href={'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(message)}>{t('inquire')}</WhatsAppLink></> : <><p>{t(terms.length ? 'creditInvalid' : 'configEmpty')}</p><WhatsAppLink className="button primary" href={'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(t('credit'))}>{t('inquire')}</WhatsAppLink></>}<small>{t('creditDisclaimer')}</small></aside></div><div className="calculatorNavigation"><Link className="button outline" href={product ? link('products/' + product.slug) : link('catalog')}>{product ? product.name : t('catalog')}</Link></div></section>;
}
