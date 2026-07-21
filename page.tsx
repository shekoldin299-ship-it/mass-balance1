'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Meal, NutrientKey, Supplement } from '@/lib/types';

const defaultSupplements: Supplement[] = [
  { id: 'zma', name: 'ZMA', time: '21:30', nutrients: { zinc: 30, magnesium: 450, b6: 10.5 } },
  { id: 'mutant', name: 'Mutant Test', time: '08:00', nutrients: { zinc: 15, magnesium: 100, b6: 4 } },
  { id: 'multi', name: 'Мультивитамины', time: '08:00', nutrients: { zinc: 10, magnesium: 50, b6: 2 } }
];

const thresholds: Record<NutrientKey, number> = {
  zinc: 40,
  magnesium: 350,
  b6: 25,
  caffeine: 400
};

const nutrientLabels: Record<NutrientKey, string> = {
  zinc: 'Цинк',
  magnesium: 'Магний из добавок',
  b6: 'Витамин B6',
  caffeine: 'Кофеин'
};

const scheduleItems = [
  ['07:00', 'Завтрак'],
  ['08:00', 'Добавки'],
  ['12:30', 'Обед'],
  ['16:00', 'Креатин'],
  ['18:30', 'Тренировка'],
  ['21:30', 'ZMA']
];

function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    const raw = localStorage.getItem(key);
    if (raw) setValue(JSON.parse(raw));
  }, [key]);
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

export default function Home() {
  const [tab, setTab] = useState<'home' | 'food' | 'calendar' | 'supplements' | 'profile'>('home');
  const [water, setWater] = useStoredState('mb-water', 0);
  const [waterGoal, setWaterGoal] = useStoredState('mb-water-goal', 2400);
  const [meals, setMeals] = useStoredState<Meal[]>('mb-meals', []);
  const [supplements, setSupplements] = useStoredState<Supplement[]>('mb-supplements', defaultSupplements);
  const [dayType, setDayType] = useStoredState('mb-day-type', 'Рабочий день');
  const [name, setName] = useStoredState('mb-name', 'Сергей');

  const totals = useMemo(() => meals.reduce((acc, meal) => ({
    calories: acc.calories + meal.calories,
    protein: acc.protein + meal.protein,
    fat: acc.fat + meal.fat,
    carbs: acc.carbs + meal.carbs,
    fastCarbs: acc.fastCarbs + meal.fastCarbs,
    slowCarbs: acc.slowCarbs + meal.slowCarbs
  }), { calories: 0, protein: 0, fat: 0, carbs: 0, fastCarbs: 0, slowCarbs: 0 }), [meals]);

  const nutrientTotals = useMemo(() => {
    const result = { zinc: 0, magnesium: 0, b6: 0, caffeine: 0 };
    supplements.forEach(item => {
      (Object.keys(result) as NutrientKey[]).forEach(key => {
        result[key] += item.nutrients[key] ?? 0;
      });
    });
    return result;
  }, [supplements]);

  const warnings = (Object.keys(nutrientTotals) as NutrientKey[]).filter(key => nutrientTotals[key] > thresholds[key]);

  function addMeal(form: HTMLFormElement) {
    const data = new FormData(form);
    const meal: Meal = {
      id: crypto.randomUUID(),
      name: String(data.get('name') || 'Приём пищи'),
      calories: Number(data.get('calories') || 0),
      protein: Number(data.get('protein') || 0),
      fat: Number(data.get('fat') || 0),
      carbs: Number(data.get('carbs') || 0),
      fastCarbs: Number(data.get('fastCarbs') || 0),
      slowCarbs: Number(data.get('slowCarbs') || 0)
    };
    setMeals([...meals, meal]);
    form.reset();
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">MASS BALANCE</p>
          <h1>{tab === 'home' ? `Привет, ${name}` : tabTitle(tab)}</h1>
          <p className="muted">{dayType}</p>
        </div>
        <div className="avatar">MB</div>
      </header>

      {tab === 'home' && (
        <section className="stack">
          <div className="grid two">
            <Metric title="Калории" value={`${totals.calories}`} subtitle="из 2900 ккал" progress={totals.calories / 2900} />
            <Metric title="Вода" value={`${water} мл`} subtitle={`из ${waterGoal} мл`} progress={water / waterGoal} />
          </div>
          <div className="grid three">
            <Mini label="Белок" value={`${totals.protein} г`} />
            <Mini label="Жиры" value={`${totals.fat} г`} />
            <Mini label="Углеводы" value={`${totals.carbs} г`} />
          </div>
          <div className="card">
            <div className="section-head"><h2>Вода</h2><span>{Math.round((water / waterGoal) * 100 || 0)}%</span></div>
            <div className="button-row">
              {[250, 350, 500].map(amount => <button key={amount} onClick={() => setWater(water + amount)}>+{amount}</button>)}
              <button className="ghost" onClick={() => setWater(0)}>Сброс</button>
            </div>
          </div>
          <div className="card">
            <div className="section-head"><h2>Углеводы</h2><span>{totals.carbs} г</span></div>
            <div className="split-bars">
              <div><span>Быстрые</span><strong>{totals.fastCarbs} г</strong></div>
              <div><span>Медленные</span><strong>{totals.slowCarbs} г</strong></div>
            </div>
          </div>
          <div className="card">
            <div className="section-head"><h2>Анализ добавок</h2><span className={warnings.length ? 'danger' : 'ok'}>{warnings.length} предупреждений</span></div>
            {warnings.length ? warnings.map(key => (
              <div className="warning" key={key}>
                <strong>{nutrientLabels[key]}: {nutrientTotals[key]} мг</strong>
                <span>Справочный порог: {thresholds[key]} мг. Проверьте сочетание продуктов.</span>
              </div>
            )) : <p className="muted">Значимых превышений не обнаружено.</p>}
          </div>
          <div className="card">
            <h2>План дня</h2>
            <div className="timeline">{scheduleItems.map(([time, item]) => <div key={time + item}><time>{time}</time><span>{item}</span></div>)}</div>
          </div>
        </section>
      )}

      {tab === 'food' && (
        <section className="stack">
          <div className="card">
            <h2>Добавить питание</h2>
            <form className="form" onSubmit={e => { e.preventDefault(); addMeal(e.currentTarget); }}>
              <input name="name" placeholder="Название блюда" required />
              <div className="grid two"><input name="calories" type="number" placeholder="Ккал" /><input name="protein" type="number" placeholder="Белок, г" /></div>
              <div className="grid two"><input name="fat" type="number" placeholder="Жиры, г" /><input name="carbs" type="number" placeholder="Углеводы, г" /></div>
              <div className="grid two"><input name="fastCarbs" type="number" placeholder="Быстрые, г" /><input name="slowCarbs" type="number" placeholder="Медленные, г" /></div>
              <button type="submit">Добавить</button>
            </form>
          </div>
          <div className="card">
            <h2>Сегодня</h2>
            {meals.length === 0 ? <p className="muted">Пока нет записей.</p> : meals.map(meal => (
              <div className="list-row" key={meal.id}><div><strong>{meal.name}</strong><span>{meal.calories} ккал · Б {meal.protein} · Ж {meal.fat} · У {meal.carbs}</span></div><button className="icon" onClick={() => setMeals(meals.filter(x => x.id !== meal.id))}>×</button></div>
            ))}
          </div>
        </section>
      )}

      {tab === 'calendar' && (
        <section className="stack">
          <div className="card">
            <h2>Тип сегодняшнего дня</h2>
            <div className="chips">{['Рабочий день', 'Выходной', 'Ночная смена', 'Тренировка', 'Отдых'].map(type => <button className={dayType === type ? 'active' : 'ghost'} key={type} onClick={() => setDayType(type)}>{type}</button>)}</div>
          </div>
          <div className="card"><h2>План дня</h2><div className="timeline">{scheduleItems.map(([time, item]) => <div key={time + item}><time>{time}</time><span>{item}</span></div>)}</div></div>
          <div className="card"><p className="muted">Следующая версия добавит конструктор повторяющихся графиков 2/2, 5/2 и произвольных циклов.</p></div>
        </section>
      )}

      {tab === 'supplements' && (
        <section className="stack">
          <div className="card"><h2>Мои добавки</h2>{supplements.map(item => <div className="list-row" key={item.id}><div><strong>{item.name}</strong><span>{item.time} · {Object.entries(item.nutrients).map(([k,v]) => `${nutrientLabels[k as NutrientKey]} ${v}`).join(', ')}</span></div><button className="icon" onClick={() => setSupplements(supplements.filter(x => x.id !== item.id))}>×</button></div>)}</div>
          <div className="card"><h2>Суммарная нагрузка</h2>{(Object.keys(nutrientTotals) as NutrientKey[]).map(key => <div className="list-row" key={key}><div><strong>{nutrientLabels[key]}</strong><span>{nutrientTotals[key]} мг из порога {thresholds[key]} мг</span></div><span className={nutrientTotals[key] > thresholds[key] ? 'danger' : 'ok'}>{nutrientTotals[key] > thresholds[key] ? 'Высоко' : 'Норма'}</span></div>)}</div>
        </section>
      )}

      {tab === 'profile' && (
        <section className="stack">
          <div className="card"><h2>Профиль</h2><label>Имя<input value={name} onChange={e => setName(e.target.value)} /></label><label>Цель воды, мл<input type="number" value={waterGoal} onChange={e => setWaterGoal(Number(e.target.value))} /></label></div>
          <div className="card"><h2>Следующие подключения</h2><p className="muted">Supabase для аккаунтов и облака, FatSecret API для продуктов, серверный каталог добавок и сканер штрихкодов.</p></div>
        </section>
      )}

      <nav className="bottom-nav">
        {[
          ['home', 'Главная'], ['food', 'Питание'], ['calendar', 'Календарь'], ['supplements', 'Добавки'], ['profile', 'Профиль']
        ].map(([key, label]) => <button key={key} className={tab === key ? 'selected' : ''} onClick={() => setTab(key as typeof tab)}>{label}</button>)}
      </nav>
    </main>
  );
}

function tabTitle(tab: string) {
  return ({ food: 'Питание', calendar: 'Календарь', supplements: 'Добавки', profile: 'Профиль' } as Record<string, string>)[tab] || 'Mass Balance';
}

function Metric({ title, value, subtitle, progress }: { title: string; value: string; subtitle: string; progress: number }) {
  return <div className="metric"><span>{title}</span><strong>{value}</strong><small>{subtitle}</small><div className="progress"><i style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }} /></div></div>;
}

function Mini({ label, value }: { label: string; value: string }) {
  return <div className="mini"><span>{label}</span><strong>{value}</strong></div>;
}
