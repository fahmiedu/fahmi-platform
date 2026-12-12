-- التخصص باللغة العربية فقط: حذف المواد الأخرى (يحذف دروسها تبعًا) وإضافة درس تجريبي عربي
delete from subjects where name <> 'اللغة العربية';

insert into lessons (subject_id, semester, unit, title)
select s.id, 1, 'الوحدة الأولى', 'النصوص: الإخلاص في العمل (درس تجريبي)'
from subjects s join grades g on g.id = s.grade_id
where g.name = 'التاسع' and s.name = 'اللغة العربية'
on conflict do nothing;
