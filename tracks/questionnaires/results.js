// Агрегаты двух анонимных CSV. Единица учёта — отправка формы.
const questionnaireData = {
  surveys: [
    {id: 'survey-1', title: 'Технологии и экономика: анкета для 3 курса'},
    {id: 'survey-2', title: 'Стартовая анкета: цифровой двойник студента (пилот)'}
  ],
  results: [
    {group:'24.Б07-э', track:'econ-3', counts:{'survey-1':4, 'survey-2':6}},
    {group:'24.Б08-э', track:'econ-3', counts:{'survey-1':21, 'survey-2':23}},
    {group:'24.Б09-э', track:'econ-3', counts:{'survey-1':12, 'survey-2':17}},
    {group:'24.Б10-э', track:'econ-3', counts:{'survey-1':4, 'survey-2':10}},
    {group:'24.Б11-э', track:'econ-3', counts:{'survey-1':15, 'survey-2':16}},
    {group:'24.Б12-э', track:'econ-3', counts:{'survey-1':14, 'survey-2':13}},
    {group:'24.Б13-э', track:'econ-3', counts:{'survey-1':18, 'survey-2':16}},
    {group:'24.Б14-э', track:'econ-3', counts:{'survey-1':18, 'survey-2':20}},
    {group:'26.Б03-э', track:'ise-1', counts:{'survey-1':12, 'survey-2':14}}
  ]
};
