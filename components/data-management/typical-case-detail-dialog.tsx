"use client";

import { useState } from "react";
import { Calendar, FileText, Paperclip, Plus, Save, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

export const caseTagOptions = ["故障监测", "故障定位", "故障预测"] as const;
export type CaseTag = (typeof caseTagOptions)[number];

export interface TypicalCaseRecord {
  id: string;
  ata: string;
  lru: string;
  title: string;
  registration: string;
  airline: string;
  severity: "high" | "medium" | "low";
  savedDate: string;
  occurrences: number;
  summary: string;
  analysisId: string;
  tag?: CaseTag;
  analysisResult?: string;
  evidence?: { label: string; value: string }[];
  attachments?: string[];
  repairRecords?: { date: string; action: string; result: string }[];
}

interface TypicalCaseDetailDialogProps {
  record: TypicalCaseRecord | null;
  onOpenChange: (open: boolean) => void;
  onSave: (record: TypicalCaseRecord) => void;
}

export function TypicalCaseDetailDialog({
  record,
  onOpenChange,
  onSave,
}: TypicalCaseDetailDialogProps) {
  if (!record) return null;

  return (
    <TypicalCaseEditor
      key={record.id}
      record={record}
      onOpenChange={onOpenChange}
      onSave={onSave}
    />
  );
}

function TypicalCaseEditor({
  record,
  onOpenChange,
  onSave,
}: Required<TypicalCaseDetailDialogProps> & { record: TypicalCaseRecord }) {
  const [draft, setDraft] = useState(() => ({
    title: record.title,
    registration: record.registration,
    airline: record.airline,
    ata: record.ata,
    lru: record.lru,
    tag: record.tag ?? "故障监测",
    analysisResult: record.analysisResult ?? record.summary,
    evidence: record.evidence ?? [
      { label: "告警 / 故障现象", value: record.title },
      { label: "重复发生", value: `${record.occurrences} 次` },
    ],
    attachments: record.attachments ?? [],
    repairRecords: record.repairRecords ?? [
      { date: record.savedDate, action: record.summary, result: "待持续跟踪" },
    ],
  }));

  const updateField = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const handleSave = () => {
    onSave({
      ...record,
      title: draft.title,
      registration: draft.registration,
      airline: draft.airline,
      ata: draft.ata,
      lru: draft.lru,
      tag: draft.tag,
      analysisResult: draft.analysisResult,
      summary: draft.analysisResult,
      evidence: draft.evidence,
      attachments: draft.attachments,
      repairRecords: draft.repairRecords,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] max-w-5xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b px-6 py-5 pr-12 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="text-xl">典型故障案例详情</DialogTitle>
            <Badge variant="outline" className="font-mono">{record.id}</Badge>
          </div>
          <DialogDescription>
            独立维护案例档案；关联分析编号仅用于溯源，不再跳转至分析流程。
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <Alert className="mb-6">
            <FileText />
            <AlertDescription>
              当前为会话草稿：保存后可在本页面继续查看和编辑，刷新页面后将恢复初始示例数据。附件仅暂存文件名，不会上传。
            </AlertDescription>
          </Alert>

          <section aria-labelledby="case-basic-heading" className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <h3 id="case-basic-heading" className="font-semibold">故障基本信息</h3>
              <span className="text-sm text-muted-foreground">案例编号 {record.id}</span>
            </div>
            <FieldGroup className="grid gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="case-title">故障标题</FieldLabel>
                <Input id="case-title" value={draft.title} onChange={(event) => updateField("title", event.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="case-registration">机号</FieldLabel>
                <Input id="case-registration" value={draft.registration} onChange={(event) => updateField("registration", event.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="case-airline">航空公司</FieldLabel>
                <Input id="case-airline" value={draft.airline} onChange={(event) => updateField("airline", event.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="case-ata">ATA 章节 / LRU</FieldLabel>
                <div className="flex gap-2">
                  <Input id="case-ata" className="max-w-24 font-mono" value={draft.ata} onChange={(event) => updateField("ata", event.target.value)} />
                  <Input aria-label="LRU" value={draft.lru} onChange={(event) => updateField("lru", event.target.value)} />
                </div>
              </Field>
              <Field>
                <FieldLabel>健康管理层级标签</FieldLabel>
                <Select value={draft.tag} onValueChange={(value: typeof draft.tag) => updateField("tag", value)}>
                  <SelectTrigger aria-label="健康管理层级标签"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {caseTagOptions.map((tag) => <SelectItem key={tag} value={tag}>{tag}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="case-occurrences">累计发生次数</FieldLabel>
                <Input id="case-occurrences" type="number" min="0" value={record.occurrences} readOnly />
              </Field>
            </FieldGroup>
          </section>

          <Separator className="my-6" />

          <section aria-labelledby="case-analysis-heading" className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <h3 id="case-analysis-heading" className="font-semibold">分析结果</h3>
              <span className="text-sm text-muted-foreground">聚焦证据、结论与可追溯附件</span>
            </div>
            <Field>
              <FieldLabel htmlFor="case-analysis-result">分析结论与后续建议</FieldLabel>
              <Textarea
                id="case-analysis-result"
                className="min-h-28"
                value={draft.analysisResult}
                onChange={(event) => updateField("analysisResult", event.target.value)}
                placeholder="记录故障原因、关键证据、结论及后续监测建议"
              />
            </Field>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <Label className="font-medium">关键数据</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => updateField("evidence", [...draft.evidence, { label: "", value: "" }])}
                >
                  <Plus data-icon="inline-start" />添加数据项
                </Button>
              </div>
              {draft.evidence.length === 0 ? (
                <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">尚无数据项，请添加关键参数、阈值或观测值。</p>
              ) : (
                <FieldGroup className="gap-3">
                  {draft.evidence.map((item, index) => (
                    <div key={`${record.id}-evidence-${index}`} className="flex flex-wrap items-center gap-2 rounded-md border p-3">
                      <Input
                        aria-label={`数据项 ${index + 1} 名称`}
                        className="min-w-36 flex-1"
                        placeholder="参数 / 数据名称"
                        value={item.label}
                        onChange={(event) => updateField("evidence", draft.evidence.map((row, rowIndex) => rowIndex === index ? { ...row, label: event.target.value } : row))}
                      />
                      <Input
                        aria-label={`数据项 ${index + 1} 数值`}
                        className="min-w-36 flex-1"
                        placeholder="观测值 / 结论"
                        value={item.value}
                        onChange={(event) => updateField("evidence", draft.evidence.map((row, rowIndex) => rowIndex === index ? { ...row, value: event.target.value } : row))}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`删除数据项 ${index + 1}`}
                        onClick={() => updateField("evidence", draft.evidence.filter((_, rowIndex) => rowIndex !== index))}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  ))}
                </FieldGroup>
              )}
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="case-attachments" className="font-medium">相关附件</Label>
                <span className="text-xs text-muted-foreground">仅记录名称，不上传</span>
              </div>
              <Input
                id="case-attachments"
                type="file"
                multiple
                accept=".csv,.xlsx,.xls,.pdf,.png,.jpg,.jpeg,.txt"
                onChange={(event) => {
                  const fileNames = Array.from(event.currentTarget.files ?? []).map((file) => file.name);
                  if (fileNames.length) updateField("attachments", [...draft.attachments, ...fileNames]);
                  event.currentTarget.value = "";
                }}
              />
              {draft.attachments.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="已选附件">
                  {draft.attachments.map((name, index) => (
                    <li key={`${name}-${index}`} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                      <Paperclip className="size-4 text-muted-foreground" />
                      <span className="max-w-64 truncate">{name}</span>
                      <Button type="button" variant="ghost" size="icon" aria-label={`移除附件 ${name}`} onClick={() => updateField("attachments", draft.attachments.filter((_, itemIndex) => itemIndex !== index))}>
                        <Trash2 />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <Separator className="my-6" />

          <section aria-labelledby="case-repair-heading" className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 id="case-repair-heading" className="font-semibold">返修记录与后续追踪</h3>
                <p className="mt-1 text-sm text-muted-foreground">记录处置措施、日期和验证结果，不包含分析流程节点。</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => updateField("repairRecords", [...draft.repairRecords, { date: "", action: "", result: "" }])}
              >
                <Plus data-icon="inline-start" />新增记录
              </Button>
            </div>
            {draft.repairRecords.length === 0 ? (
              <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">尚无返修记录。</p>
            ) : (
              <FieldGroup className="gap-3">
                {draft.repairRecords.map((repair, index) => (
                  <div key={`${record.id}-repair-${index}`} className="grid gap-3 rounded-md border p-3 md:grid-cols-[10rem_1fr_1fr_auto] md:items-end">
                    <Field>
                      <FieldLabel htmlFor={`repair-date-${index}`}>日期</FieldLabel>
                      <Input id={`repair-date-${index}`} type="date" value={repair.date} onChange={(event) => updateField("repairRecords", draft.repairRecords.map((row, rowIndex) => rowIndex === index ? { ...row, date: event.target.value } : row))} />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor={`repair-action-${index}`}>处置措施</FieldLabel>
                      <Input id={`repair-action-${index}`} value={repair.action} onChange={(event) => updateField("repairRecords", draft.repairRecords.map((row, rowIndex) => rowIndex === index ? { ...row, action: event.target.value } : row))} placeholder="更换 / 检查 / 清洁" />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor={`repair-result-${index}`}>验证结果</FieldLabel>
                      <Input id={`repair-result-${index}`} value={repair.result} onChange={(event) => updateField("repairRecords", draft.repairRecords.map((row, rowIndex) => rowIndex === index ? { ...row, result: event.target.value } : row))} placeholder="测试正常 / 持续观察" />
                    </Field>
                    <Button type="button" variant="ghost" size="icon" aria-label={`删除返修记录 ${index + 1}`} onClick={() => updateField("repairRecords", draft.repairRecords.filter((_, rowIndex) => rowIndex !== index))}>
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </FieldGroup>
            )}
          </section>

          <div className="mt-6 flex flex-wrap items-center gap-2 rounded-md bg-muted/50 px-4 py-3 text-sm">
            <Calendar className="size-4 text-muted-foreground" />
            <span className="text-muted-foreground">来源分析编号</span>
            <span className="font-mono">{record.analysisId}</span>
            <span className="text-muted-foreground">· 仅作溯源信息</span>
          </div>
        </div>

        <DialogFooter className="border-t px-6 py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button type="button" onClick={handleSave}>
            <Save data-icon="inline-start" />保存草稿
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
