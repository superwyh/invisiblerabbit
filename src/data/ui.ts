import type { Language } from '../types';

export const languages = ['zh', 'en', 'ja', 'ko'] as const;
export const codes = {zh:'zh-CN', en:'en', ja:'ja', ko:'ko'};
export const names = {zh:'中文', en:'EN', ja:'日本語', ko:'한국어'};
const words = {
  language: ['切换语言','Language','言語を変更','언어 변경'],
  about: ['工作室介绍','About the studio','スタジオ紹介','스튜디오 소개'],
  events: ['参展','Exhibitions','出展','전시 참가'],
  games: ['游戏','Games','ゲーム','게임'],
  awards: ['获奖与入选','Awards & selections','受賞・選出','수상 및 선정'],
  close: ['关闭','Close','閉じる','닫기'],
  photo: ['现场照片','Event photos','会場写真','현장 사진'],
  zoom: ['查看大图','Enlarge','拡大','확대'],
  prev: ['上一张','Previous image','前の写真','이전 사진'],
  next: ['下一张','Next image','次の写真','다음 사진'],
  organizer: ['主办','Organizers','主催','주최'],
  venue: ['地点','Venue','会場','장소'],
  date: ['日期','Dates','開催日','날짜'],
  shots: ['游戏截图','Screenshots','スクリーンショット','게임 화면'],
} satisfies Record<string, [string, string, string, string]>;

export type Label = keyof typeof words;
export const translator = (lang: Language) => (key: Label) => words[key][languages.indexOf(lang)];
