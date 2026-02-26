"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { 
  getCurrentAnalysis, 
  getHistoryEntryById, 
  updateHistoryEntry,
  calculateAdjustedScore,
  HistoryEntry,
  SkillConfidence 
} from "@/lib/historyManager";
import { getCategoryLabel, SkillCategories } from "@/lib/skillExtractor";
import {
  Target,
  CheckCircle,
  Calendar,
  HelpCircle,
  Building2,
  Briefcase,
  TrendingUp,
  ArrowLeft,
  Download,
  Copy,
  FileText,
  CheckSquare,
  Lightbulb,
  Zap,
  Users,
  Globe,
  MapPin,
  Clock,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { CompanyIntel, RoundMapping } from "@/lib/companyIntel";

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const [analysis, setAnalysis] = useState<HistoryEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [adjustedScore, setAdjustedScore] = useState(0);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);

  const calculateScore = useCallback((entry: HistoryEntry) => {
    return calculateAdjustedScore(
      entry.baseReadinessScore,
      entry.skillConfidenceMap,
      entry.extractedSkills.allSkills.length
    );
  }, []);

  useEffect(() => {
    const historyId = searchParams.get("id");
    let entry: HistoryEntry | null = null;

    if (historyId) {
      entry = getHistoryEntryById(historyId);
    } else {
      entry = getCurrentAnalysis();
    }

    if (entry) {
      // Initialize skillConfidenceMap if not exists
      if (!entry.skillConfidenceMap) {
        entry.skillConfidenceMap = {};
      }
      // Calculate initial adjusted score
      const score = calculateAdjustedScore(
        entry.baseReadinessScore,
        entry.skillConfidenceMap,
        entry.extractedSkills.allSkills.length
      );
      entry.readinessScore = score;
      setAdjustedScore(score);
    }

    setAnalysis(entry);
    setLoading(false);
  }, [searchParams, calculateScore]);

  const handleSkillToggle = (skill: string, checked: boolean) => {
    if (!analysis) return;

    const newConfidence: SkillConfidence = checked ? "know" : "practice";
    const updatedMap = { ...analysis.skillConfidenceMap, [skill]: newConfidence };
    
    // Calculate new score
    const newScore = calculateAdjustedScore(
      analysis.baseReadinessScore,
      updatedMap,
      analysis.extractedSkills.allSkills.length
    );

    const updatedAnalysis = {
      ...analysis,
      skillConfidenceMap: updatedMap,
      readinessScore: newScore,
    };

    setAnalysis(updatedAnalysis);
    setAdjustedScore(newScore);
    updateHistoryEntry(updatedAnalysis);
  };

  const getSkillConfidence = (skill: string): SkillConfidence => {
    return analysis?.skillConfidenceMap[skill] || "practice";
  };

  const getWeakSkills = () => {
    if (!analysis) return [];
    return analysis.extractedSkills.allSkills.filter(
      (skill) => getSkillConfidence(skill) === "practice"
    );
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess(label);
      setTimeout(() => setCopySuccess(null), 2000);
    });
  };

  const generatePlanText = () => {
    if (!analysis) return "";
    return analysis.plan.map((day) => 
      `Day ${day.day}: ${day.title}\n${day.tasks.map((t) => `  - ${t}`).join("\n")}`
    ).join("\n\n");
  };

  const generateChecklistText = () => {
    if (!analysis) return "";
    return analysis.checklist.map((round) => 
      `${round.round}: ${round.title}\n${round.items.map((item) => `  - [ ] ${item.text}`).join("\n")}`
    ).join("\n\n");
  };

  const generateQuestionsText = () => {
    if (!analysis) return "";
    return analysis.questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
  };

  const downloadAsTxt = () => {
    if (!analysis) return;
    
    const content = `PLACEMENT PREPARATION ANALYSIS
==============================

Company: ${analysis.company || "N/A"}
Role: ${analysis.role || "N/A"}
Date: ${new Date(analysis.createdAt).toLocaleDateString()}
Readiness Score: ${adjustedScore}/100

SKILLS EXTRACTED
----------------
${analysis.extractedSkills.allSkills.join(", ") || "General fresher stack"}

SKILL SELF-ASSESSMENT
---------------------
${analysis.extractedSkills.allSkills.map((skill) => {
  const confidence = getSkillConfidence(skill);
  return `${skill}: ${confidence === "know" ? "✓ I know this" : "○ Need practice"}`;
}).join("\n")}

7-DAY PREPARATION PLAN
----------------------
${generatePlanText()}

ROUND-WISE CHECKLIST
--------------------
${generateChecklistText()}

INTERVIEW QUESTIONS
-------------------
${generateQuestionsText()}

==============================
Generated by Placement Prep Platform
`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `placement-prep-${analysis.company || "analysis"}-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[hsl(245,58%,51%)] border-t-transparent" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">
          No Analysis Found
        </h2>
        <p className="text-slate-600 mb-6">
          Analyze a job description to see results here.
        </p>
        <Link href="/dashboard/analyze">
          <Button className="bg-[hsl(245,58%,51%)] hover:bg-[hsl(245,58%,45%)]">
            Analyze JD
          </Button>
        </Link>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-orange-600";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-green-100";
    if (score >= 60) return "bg-yellow-100";
    return "bg-orange-100";
  };

  const getSizeIcon = (size: string) => {
    switch (size) {
      case "enterprise":
        return <Building2 className="h-5 w-5" />;
      case "midsize":
        return <Users className="h-5 w-5" />;
      default:
        return <Zap className="h-5 w-5" />;
    }
  };

  const getSizeColor = (size: string) => {
    switch (size) {
      case "enterprise":
        return "bg-blue-100 text-blue-700";
      case "midsize":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link href="/dashboard/analyze">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Analysis Results</h1>
          <div className="flex items-center gap-4 mt-2 text-slate-600">
            {analysis.company && (
              <span className="flex items-center gap-1">
                <Building2 className="h-4 w-4" />
                {analysis.company}
              </span>
            )}
            {analysis.role && (
              <span className="flex items-center gap-1">
                <Briefcase className="h-4 w-4" />
                {analysis.role}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div
            className={`px-6 py-3 rounded-xl ${getScoreBg(adjustedScore)}`}
          >
            <p className="text-sm text-slate-600">Readiness Score</p>
            <p
              className={`text-3xl font-bold ${getScoreColor(adjustedScore)}`}
            >
              {adjustedScore}/100
            </p>
            {adjustedScore !== analysis.baseReadinessScore && (
              <p className="text-xs text-slate-500 mt-1">
                Base: {analysis.baseReadinessScore} 
                {adjustedScore > analysis.baseReadinessScore ? "+" : ""}
                {adjustedScore - analysis.baseReadinessScore}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Company Intel */}
      {analysis.companyIntel && (
        <Card className="border-0 shadow-lg shadow-slate-200/50 bg-gradient-to-r from-[hsl(245,58%,51%)]/5 to-blue-600/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Globe className="h-5 w-5 text-[hsl(245,58%,51%)]" />
              Company Intel
              <Badge variant="secondary" className="ml-2 text-xs">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Demo Mode: Generated heuristically
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                <Building2 className="h-5 w-5 text-slate-500" />
                <div>
                  <p className="text-xs text-slate-500">Company</p>
                  <p className="font-semibold text-slate-900">{analysis.companyIntel.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                <MapPin className="h-5 w-5 text-slate-500" />
                <div>
                  <p className="text-xs text-slate-500">Industry</p>
                  <p className="font-semibold text-slate-900">{analysis.companyIntel.industry}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                <div className={`p-1 rounded ${getSizeColor(analysis.companyIntel.size)}`}>
                  {getSizeIcon(analysis.companyIntel.size)}
                </div>
                <div>
                  <p className="text-xs text-slate-500">Size</p>
                  <p className="font-semibold text-slate-900">{analysis.companyIntel.sizeLabel}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
                <Clock className="h-5 w-5 text-slate-500" />
                <div>
                  <p className="text-xs text-slate-500">Typical Rounds</p>
                  <p className="font-semibold text-slate-900">{analysis.companyIntel.typicalRounds}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-4 p-4 bg-white rounded-lg">
              <p className="text-sm font-medium text-slate-700 mb-2">Typical Hiring Focus:</p>
              <div className="flex flex-wrap gap-2">
                {analysis.companyIntel.hiringFocus.map((focus, idx) => (
                  <Badge key={idx} variant="secondary" className="bg-[hsl(245,58%,51%)]/10 text-[hsl(245,58%,51%)]">
                    {focus}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Round Mapping */}
      {analysis.roundMapping.length > 0 && (
        <Card className="border-0 shadow-lg shadow-slate-200/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Clock className="h-5 w-5 text-[hsl(245,58%,51%)]" />
              Interview Round Mapping
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200" />
              
              <div className="space-y-6">
                {analysis.roundMapping.map((round, idx) => (
                  <div key={idx} className="relative flex gap-4">
                    {/* Timeline dot */}
                    <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full bg-[hsl(245,58%,51%)] text-white flex items-center justify-center font-bold shadow-lg">
                      R{round.round}
                    </div>
                    
                    <div className="flex-1 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                        <div>
                          <h4 className="font-semibold text-slate-900 text-lg">{round.title}</h4>
                          <p className="text-slate-600 mt-1">{round.description}</p>
                        </div>
                      </div>
                      
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <span className="font-medium">Why this matters:</span> {round.whyItMatters}
                        </p>
                      </div>
                      
                      <div className="mt-3 flex flex-wrap gap-2">
                        {round.focusAreas.map((area, areaIdx) => (
                          <Badge key={areaIdx} variant="outline" className="text-slate-600">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skills Extracted with Self-Assessment */}
      <Card className="border-0 shadow-lg shadow-slate-200/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Target className="h-5 w-5 text-[hsl(245,58%,51%)]" />
            Key Skills Extracted
            <span className="text-sm font-normal text-slate-500 ml-2">
              (Toggle your confidence level)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analysis.extractedSkills.allSkills.length === 0 ? (
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-slate-600">
                No specific skills detected. Showing general fresher stack:
              </p>
              <div className="flex flex-wrap gap-3 mt-3">
                {["DSA", "OOP", "Java/Python"].map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  >
                    <span className="text-sm font-medium text-slate-700">{skill}</span>
                    <Switch
                      checked={getSkillConfidence(skill) === "know"}
                      onCheckedChange={(checked: boolean) => handleSkillToggle(skill, checked)}
                    />
                    <span className={`text-xs ${getSkillConfidence(skill) === "know" ? "text-green-600" : "text-orange-500"}`}>
                      {getSkillConfidence(skill) === "know" ? "I know this" : "Need practice"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {(Object.keys(analysis.extractedSkills.categories) as Array<
                keyof SkillCategories
              >).map((category) => {
                const skills = analysis.extractedSkills.categories[category];
                if (skills.length === 0) return null;
                return (
                  <div key={category}>
                    <h4 className="text-sm font-medium text-slate-500 mb-2">
                      {getCategoryLabel(category)}
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {skills.map((skill) => (
                        <div
                          key={skill}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:shadow-sm transition-shadow"
                        >
                          <span className="text-sm font-medium text-slate-700">{skill}</span>
                          <Switch
                            checked={getSkillConfidence(skill) === "know"}
                            onCheckedChange={(checked: boolean) => handleSkillToggle(skill, checked)}
                          />
                          <span className={`text-xs font-medium ${getSkillConfidence(skill) === "know" ? "text-green-600" : "text-orange-500"}`}>
                            {getSkillConfidence(skill) === "know" ? "I know this" : "Need practice"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-4 p-3 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">
              <span className="font-medium">Scoring:</span> +2 points for each skill marked &quot;I know this&quot;, -2 points for each skill marked &quot;Need practice&quot;
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Preparation Checklist */}
      <Card className="border-0 shadow-lg shadow-slate-200/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <CheckCircle className="h-5 w-5 text-[hsl(245,58%,51%)]" />
            Round-wise Preparation Checklist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {analysis.checklist.map((round) => (
              <div key={round.round} className="border rounded-xl p-4">
                <h4 className="font-semibold text-slate-900 mb-1">
                  {round.round}: {round.title}
                </h4>
                <ul className="space-y-2 mt-3">
                  {round.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Checkbox id={`${round.round}-${idx}`} />
                      <label
                        htmlFor={`${round.round}-${idx}`}
                        className="text-sm text-slate-600 cursor-pointer"
                      >
                        {item.text}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 7-Day Plan */}
      <Card className="border-0 shadow-lg shadow-slate-200/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Calendar className="h-5 w-5 text-[hsl(245,58%,51%)]" />
            7-Day Preparation Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {analysis.plan.map((day) => (
              <div
                key={day.day}
                className="border rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-8 w-8 rounded-lg bg-[hsl(245,58%,51%)]/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-[hsl(245,58%,51%)]">
                      D{day.day}
                    </span>
                  </div>
                  <h4 className="font-medium text-slate-900">{day.title}</h4>
                </div>
                <ul className="space-y-1">
                  {day.tasks.map((task, idx) => (
                    <li key={idx} className="text-sm text-slate-600 flex items-start gap-2">
                      <span className="text-[hsl(245,58%,51%)] mt-1">•</span>
                      {task}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Interview Questions */}
      <Card className="border-0 shadow-lg shadow-slate-200/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <HelpCircle className="h-5 w-5 text-[hsl(245,58%,51%)]" />
            Likely Interview Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.questions.map((question, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 rounded-xl border border-slate-200/60 hover:bg-slate-50/50 transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-[hsl(245,58%,51%)]/10 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-[hsl(245,58%,51%)]">
                    {idx + 1}
                  </span>
                </div>
                <p className="text-slate-700">{question}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export Tools */}
      <Card className="border-0 shadow-lg shadow-slate-200/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Download className="h-5 w-5 text-[hsl(245,58%,51%)]" />
            Export & Share
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Button
              variant="outline"
              onClick={() => copyToClipboard(generatePlanText(), "Plan")}
              className="justify-start"
            >
              <Calendar className="mr-2 h-4 w-4" />
              {copySuccess === "Plan" ? "Copied!" : "Copy 7-Day Plan"}
            </Button>
            <Button
              variant="outline"
              onClick={() => copyToClipboard(generateChecklistText(), "Checklist")}
              className="justify-start"
            >
              <CheckSquare className="mr-2 h-4 w-4" />
              {copySuccess === "Checklist" ? "Copied!" : "Copy Checklist"}
            </Button>
            <Button
              variant="outline"
              onClick={() => copyToClipboard(generateQuestionsText(), "Questions")}
              className="justify-start"
            >
              <HelpCircle className="mr-2 h-4 w-4" />
              {copySuccess === "Questions" ? "Copied!" : "Copy 10 Questions"}
            </Button>
            <Button
              variant="outline"
              onClick={downloadAsTxt}
              className="justify-start border-[hsl(245,58%,51%)] text-[hsl(245,58%,51%)] hover:bg-[hsl(245,58%,51%)] hover:text-white"
            >
              <FileText className="mr-2 h-4 w-4" />
              Download as TXT
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Action Next Box */}
      <Card className="border-0 shadow-lg shadow-slate-200/50 bg-gradient-to-r from-[hsl(245,58%,51%)]/5 to-purple-600/5">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="h-5 w-5 text-[hsl(245,58%,51%)]" />
                <h3 className="font-semibold text-slate-900">Action Next</h3>
              </div>
              
              {getWeakSkills().length > 0 ? (
                <>
                  <p className="text-sm text-slate-600 mb-2">
                    Top skills to focus on:
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {getWeakSkills().slice(0, 3).map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="bg-orange-100 text-orange-700"
                      >
                        {skill}
                      </Badge>
                    ))}
                    {getWeakSkills().length > 3 && (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                        +{getWeakSkills().length - 3} more
                      </Badge>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-green-600 mb-4">
                  ✓ Great job! You&apos;ve marked all skills as known.
                </p>
              )}
              
              <p className="text-slate-700 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[hsl(245,58%,51%)]" />
                <span className="font-medium">Suggested next step:</span>
                Start Day 1 of your preparation plan now.
              </p>
            </div>
            <Link href="#plan">
              <Button className="bg-[hsl(245,58%,51%)] hover:bg-[hsl(245,58%,45%)] whitespace-nowrap">
                Start Day 1 Plan
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-center gap-4">
        <Link href="/dashboard/analyze">
          <Button
            variant="outline"
            className="border-[hsl(245,58%,51%)] text-[hsl(245,58%,51%)] hover:bg-[hsl(245,58%,51%)] hover:text-white"
          >
            <TrendingUp className="mr-2 h-4 w-4" />
            Analyze Another JD
          </Button>
        </Link>
        <Link href="/dashboard/history">
          <Button className="bg-[hsl(245,58%,51%)] hover:bg-[hsl(245,58%,45%)]">
            <Calendar className="mr-2 h-4 w-4" />
            View History
          </Button>
        </Link>
      </div>
    </div>
  );
}
