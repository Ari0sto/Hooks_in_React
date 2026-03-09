import { useState, useEffect } from 'react'
import './App.css'

// Новый тип данных
type MonoCurrency = {
  currencyCodeA: number; // Код валюты, которую покупаем/продаем (например USD)
  currencyCodeB: number; // Код базовой валюты (Гривна)
  date: number;
  rateBuy?: number;      // Может отсутствовать (например, для редких валют)
  rateSell?: number;     // Может отсутствовать
  rateCross?: number;    // Кросс-курс, если нет прямой покупки/продажи
};

// Перевод кодов в строки
const CURRENCY_DICT: Record<number, string> = {
  840: 'USD',
  978: 'EUR',
  985: 'PLN',
  826: 'GBP',
  756: 'CHF'
};

function App() {
  // Хук состояния для хранения массива курсов
  const [rates, setRates] = useState<MonoCurrency[]>([]);

  // Хук эффекта для загрузки данных (API)
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await fetch('https://api.monobank.ua/bank/currency');

        if (!res.ok) throw new Error('Ошибка при получении данных (возможно CORS)');

        const data: MonoCurrency[] = await res.json();

        // Фильтр по словарю
        const filteredData = data.filter(
          (item) => item.currencyCodeB === 980 && CURRENCY_DICT[item.currencyCodeA]
        );

        setRates(filteredData);
      } catch (error) {
        console.error('Ошибкa:', error);
      }
    };

    fetchRates();
  }, []); // Пустой массив зависимостей, чтобы эффект выполнялся только один раз при монтировании

  return (
    <div className='widget-container'>
      <h2 className='widget-title'>Средний курс валют в банках</h2>

      <div className='list-header'>
        <div className='col currency-col'>Валюта</div>
        <div className='col'>Покупка</div>
        <div className='col'>Продажа</div>
      </div>

      <div className='rates-list'>
        {rates.map((item) => (
          <div className='rate-row' key={item.currencyCodeA}>
            {/* Название валюты берем из нашего словаря */}
            <div className='col currency-col currency-name'>
              {CURRENCY_DICT[item.currencyCodeA]}
            </div>
            
            {/* Выводим покупку/продажу. Если их нет - выводим кросс-курс */}
            <div className='col rate-value'>
              {item.rateBuy ? item.rateBuy.toFixed(4) : item.rateCross?.toFixed(4)}
            </div>
            <div className='col rate-value'>
              {item.rateSell ? item.rateSell.toFixed(4) : item.rateCross?.toFixed(4)}
            </div>
          </div>
        ))}
      </div>

      <div className='widget-footer'>
        Источник: API Monobank
      </div>
    </div>
  );
}

export default App;