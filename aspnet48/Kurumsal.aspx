<%@ Page Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Kurumsal.aspx.cs" Inherits="KurumsalPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server"><%= T("about_kicker") %> — <%= ClinicNameEncoded %></asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="section section-white">
        <div class="container">
            <p class="kicker"><%= T("about_kicker") %></p>
            <h1 class="section-title font-display" style="font-size:38px;"><%= AboutHeadlineEncoded %></h1>
            <p class="page-subtitle" style="max-width:780px;margin-top:18px;line-height:1.75;"><%= AboutStoryEncoded %></p>

            <div class="grid-2" style="margin-top:40px;">
                <article class="card">
                    <div>
                        <h2 class="font-display"><%= T("about_mission") %></h2>
                        <p style="margin-top:10px;"><%= MissionEncoded %></p>
                    </div>
                </article>
                <article class="card">
                    <div>
                        <h2 class="font-display"><%= T("about_vision") %></h2>
                        <p style="margin-top:10px;"><%= VisionEncoded %></p>
                    </div>
                </article>
            </div>

            <div class="panel-card" style="margin-top:28px;">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;"><%= T("about_sterilization") %></h2>
                <p style="margin:10px 0 0;font-size:14px;color:#475569;line-height:1.7;"><%= SterilizationNoteEncoded %></p>
            </div>

            <!-- KVKK Aydınlatma Metni -->
            <section id="kvkk" class="kvkk-box">
                <p class="kicker"><%= T("kvkk_kicker") %></p>
                <h2 class="font-display" style="font-size:24px;color:#0C2340;"><%= T("kvkk_heading") %></h2>
                <p style="margin:12px 0 0;font-size:14px;color:#334155;line-height:1.7;"><%= T("kvkk_intro") %></p>
                <h3 class="font-display" style="font-size:16px;color:#0C2340;margin-top:20px;"><%= T("kvkk_rights_title") %></h3>
                <ul class="kvkk-list">
                    <li><%= T("kvkk_r1") %></li>
                    <li><%= T("kvkk_r2") %></li>
                    <li><%= T("kvkk_r3") %></li>
                    <li><%= T("kvkk_r4") %></li>
                </ul>
                <p style="margin:18px 0 0;font-size:13px;color:#475569;">
                    <%= T("kvkk_contact") %>: <strong dir="ltr"><%= EmailEncoded %></strong>
                </p>
            </section>
        </div>
    </section>
</asp:Content>
