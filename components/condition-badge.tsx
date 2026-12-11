"use client";
import type {Product} from '@/data/products';
import {useText} from './hooks';
export function ConditionBadge({product}:{product:Product}){const {t}=useText();return product.condition==='used'?<span className="conditionBadge">{t('preOwnedBadge')}</span>:null;}
export function ConditionLabel({product}:{product:Product}){const {t}=useText();return product.condition?<p className="conditionLabel">{t('deviceCondition')}: <strong>{t(product.condition==='used'?'preOwnedBadge':product.condition)}</strong></p>:null;}
