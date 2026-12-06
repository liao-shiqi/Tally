import { RELATION_OPTIONS } from "@/types";

export type ImportFieldGuide = {
  name: string;
  required: boolean;
  typeLabel: string;
  example: string;
  rules: string;
};

/** 与 Excel 模板列一一对应的字段说明 */
export const IMPORT_FIELD_GUIDES: ImportFieldGuide[] = [
  {
    name: "礼金本",
    required: true,
    typeLabel: "文本（短文本）",
    example: "张三婚礼礼金本",
    rules:
      "必填。必须与系统中已创建的礼金本名称完全一致（含标点与空格），才会自动关联到对应账本。",
  },
  {
    name: "姓名",
    required: true,
    typeLabel: "文本（短文本）",
    example: "李四",
    rules: "必填。来宾姓名；导入后按拼音首字母分组。",
  },
  {
    name: "金额",
    required: true,
    typeLabel: "数字（可含小数，≥ 0）",
    example: "500 或 800.5",
    rules: "必填。礼金金额，单位为元；不可为负数。",
  },
  {
    name: "关系",
    required: false,
    typeLabel: "文本（枚举建议值）",
    example: "同事",
    rules: `建议填写：${RELATION_OPTIONS.join("、")}。也可填自定义文本；留空时导入为「其他」。`,
  },
  {
    name: "备注",
    required: false,
    typeLabel: "文本（长文本）",
    example: "随份子",
    rules: "选填。任意说明文字。",
  },
  {
    name: "日期",
    required: false,
    typeLabel: "日期",
    example: "2026-03-01",
    rules:
      "建议格式 YYYY-MM-DD。也支持 2026/3/1 或 Excel 日期单元格。留空则使用导入当天日期。",
  },
  {
    name: "回礼状态",
    required: false,
    typeLabel: "枚举文本",
    example: "未回礼",
    rules:
      "填写「已回礼」或「未回礼」。也可使用：已回 / yes / 1 / true 表示已回礼。其他值或留空视为未回礼。",
  },
  {
    name: "回礼金额",
    required: false,
    typeLabel: "数字（可含小数，≥ 0）",
    example: "800",
    rules: "选填。仅在已回礼时有意义；未回礼时可留空。",
  },
  {
    name: "回礼备注",
    required: false,
    typeLabel: "文本（短文本）",
    example: "已回红包",
    rules: "选填。回礼相关说明。",
  },
];

export const IMPORT_USAGE_STEPS = [
  "先在首页创建好要用到的礼金本，名称与模板「礼金本」列保持一致。",
  "点击「下载导入模板」，打开其中的「导入模板」工作表（另有「填写说明」工作表可参考）。",
  "不要修改表头列名与列顺序；可删除示例行，按同样列结构新增数据行。",
  "填写完成后回到本页「选择 Excel 校验」，系统会生成预览表。",
  "正常行默认勾选；与账本重复或文件内重复的行需手动勾选确认；错误行不可导入。",
  "确认无误后点击「确认导入」。导入为新增账目，不会覆盖已有记录。",
];

export const IMPORT_TEMPLATE_STYLE = [
  "文件格式：.xlsx（Excel 工作簿）",
  "工作表：建议使用「导入模板」；系统也会识别名称含「导入」或「明细」的工作表，否则取第一张表。",
  "表头（第 1 行，不可改名）：礼金本、姓名、金额、关系、备注、日期、回礼状态、回礼金额、回礼备注",
  "数据从第 2 行开始，一行一条账目。",
  "编码与单元格：普通文本/数字即可；日期列可用 Excel 日期格式。",
];
