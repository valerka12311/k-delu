/* Fictional examples only. Keep the public branch separate from the collected data. */
window.marketExample=(()=>{
  const categories={ocr:'Распознавание документов',erp:'1С',bot:'Чат-боты',rag:'Поиск по документам'};
  const labels=tags=>tags.map(t=>categories[t]);
  const jobs=[
    ['T-01','Пекарня «Тёплый хлеб»','Сверять накладные с заказом','Проверить количество и цены по артикулам. Показать расхождения и строки, требующие ручного разбора.','Тестовые накладные, заказы и перечень расхождений.','Найти от 95% отмеченных расхождений на контрольных документах.',['ocr','erp'],80000,14],
    ['T-02','Отель «Южная бухта»','Подготовить ответы на вопросы гостей','Собрать ответы по правилам отеля. Передавать спорные запросы администратору.','Правила проживания и примеры обращений.','Не менее 40 из 50 ответов приняты администратором.',['bot','rag'],55000,10]
  ].map(([id,company,title,task,inputs,kpi,tags,budget,days])=>({id,company,title,task,inputs,kpi,tags,budget,days,labels:labels(tags),entity:id,tools:[],area:'Краснодарский край',source:'Демо',kind:'Пример',signal:title,url:'',caution:'Вымышленный пример для проверки интерфейса. Работа на тестовых данных.'}));
  const experts=[
    ['D-01','Студия «Регистр»',['ocr','erp'],'Проверка первичных документов и перенос согласованных строк в тестовую базу 1С.',70000,12],
    ['D-02','Команда «Линия»',['bot','rag'],'Чат-боты с ответами по регламентам и передачей сложных запросов оператору.',52000,10],
    ['D-03','Алексей В.',['ocr','bot'],'Проверка полей документов и разработка чат-ботов.',40000,8]
  ].map(([id,name,tags,evidence,price,days])=>({id,name,entity:id,tags,evidence,price,days,kind:id==='D-03'?'Частный специалист':'Команда',specialization:categories[tags[0]],labels:labels(tags),source:'Демо',tools:[],verified:false,check:'Уточнить формат тестирования и границы работ.',refs:[{tags,detail:evidence,source:'Демо',url:'',level:1}]}));
  return {version:1,testOnly:true,asOf:'2026-12-12',jobs,experts,categories};
})();
