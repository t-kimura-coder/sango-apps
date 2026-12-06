"use strict";

// index.htmlのapp.js/style.css読み込み時の?v=番号と合わせて手動更新する
const APP_VERSION = 145;

// Boxのアップロード用メールアドレス（アップロード専用なので公開されても問題ない、と判断済み）。
// 決まったらここに書く。空のあいだは設定画面で入力したアドレスを使う
const BOX_UPLOAD_EMAIL = "____________.3hytytn6hfzb6y1u@u.box.com"; // Box「7.現場ナビ/報告/社内報告」のアップロード用（アップロード専用なので公開しても読まれない）

// お知らせ。機能追加・不具合修正のたびに、先頭へ {date, type: "feature"|"fix", text} を追記する
// （自動では増えないので、書き忘れるとお知らせが古いまま残る）
const ANNOUNCEMENTS = [
  { date: "2026-12-06", type: "feature", text: "手引書の項目の図を、元の図面（CAD）から作った線の図にしました。拡大しても字や線がぼやけません。項目の図を押すと、その図だけが大きく開き、指で広げて拡大できます。上の「ページのどこか見る」で、ページ全体のどこの図かに色が付きます。新しい手引書（約26MB・Wi-Fiで）を受け取ると使えます" },
  { date: "2026-12-06", type: "fix", text: "手引書の「項目ごと」のバグチェックの直し：「ページ全体」で左右に払って隣のページへ行くと「項目ごと」に戻り、続けて払えなかった、検索で同じページの2つ目以降の行を押しても最初の項目へ送られていた、項目の図を押した時に拡大したままだと色の場所が画面の外になることがあった、ダークモードで図のそばの小さな字が読みにくかった、横向きで拡大ボタンが浮く・切り替えボタンが画面の端にかかっていた。前の版のアプリで新しい手引書を受け取っていた時は、受け取り直しの案内が出ます" },
  { date: "2026-12-06", type: "feature", text: "標準施工手引書を「項目ごと」で読めるようにしました。ページを開くと、項目（A・B…）ごとに、見出し・その項目の図（色つき）・手引書の文（そのまま）がスマホの字の大きさで並びます。上の「ページ全体」を押すと、今までどおり図面1枚で見られます。項目の図を押すと、ページ全体のどこの図かに色が付きます。検索から開いた時は、その言葉がある項目のところまで送ります。章の一覧に章の絵を付けました。新しい手引書（約24MB・Wi-Fiで）を受け取ると使えます" },
  { date: "2026-11-28", type: "fix", text: "標準施工手引書まわりの細かい所を直しました：マニュアルを受け取り直すたびに、変わっていない手引書（約18MB）まで受け取り直していた、手引書を削除するとホームの「やること」に受け取りの案内が出続けた、まだ手引書が無い時の「やること」の文が分かりにくかった、一覧の「手引書の中を探す」欄が右に少しはみ出していた、一覧を見ている間に同期が走ると一覧が描き直されて位置がずれることがあった" },
  { date: "2026-11-28", type: "feature", text: "ホームの「次に見る項目」の下に「資料」の段を足しました。今は「📘 標準施工手引書」が1行あり、押すと章ごとの一覧（上に「手引書の中を探す」欄）が開きます。まだこの iPhone に無い時は、その行から受け取れます（約18MB・Wi-Fiで）。これから会社の資料が増えたら、この段に並びます。工程タブの入口もこれまでどおりです" },
  { date: "2026-11-28", type: "feature", text: "標準施工手引書の図面を見ている時に iPhone を横にすると、横の幅いっぱいに図が大きくなるようにしました（上の帯と下のボタンも細くなります）。縦に戻すと縦の幅に合わせ直します。画面の向きのロックがかかっていると横になりません。iPhone のコントロールセンターでロックを外してください" },
  { date: "2026-11-28", type: "feature", text: "標準施工手引書の図面の画面から、下の目次をなくしました。図面が画面いっぱいに見えます。隣のページへは下の「‹ 前 ／ 次 ›」か、左右に払って移れます。ほかのページを探す時は「← 戻る」で一覧へ。一覧のいちばん上に「手引書の中を探す」欄を足しました。言葉を打つと当たったページだけに絞られ、押すとその言葉に黄色の色が付いた図面が開きます。戻ると、打った言葉と一覧はそのまま残っています。工程タブの検索でも、今までどおりマニュアルの下に手引書が出ます" },
  { date: "2026-11-28", type: "feature", text: "工程の中で標準施工手引書（会社の施工の図面）が見られるようになりました。マニュアルの項目の一番下に、その項目に関係する手引書のページが並びます。工程タブの「📘 手引書を章から見る」から章ごとの一覧も開けます。工程タブの検索でも手引書の中の言葉を探せます（出たものを押すと、その言葉に色が付いた図面が開きます）。設定から「手引書を受け取る」を押すと、このiPhoneに入ります（約18MB・Wi-Fiで）。マニュアルを新しく受け取る時は、続けて手引書も受け取ります。" },
  { date: "2026-11-18", type: "feature", text: "上司が口頭で答えてくれた疑問が分かるようになりました。上司が見守りで「口頭で回答済み」を押すと、疑問のメモの下に「○○さんが口頭で回答済み」（一言があれば添えて）と出ます。その疑問には「答えをメモする」（聞いた答えを自分の言葉で書く。あとで直せます。自分だけに見え、上司の見守りには出ません）と「今回はメモしない」が付きます。ホームの「やること」には「口頭で答えてもらった疑問：答えのメモ待ち」が1行出ます。閉じるだけでは消えず、メモするか「今回はメモしない」を選ぶと減ります（催促の通知は出ません）" },
  { date: "2026-11-07", type: "feature", text: "報告タブの「① 写真を入れる」を見やすくしました。「撮る」「取り込む」が一番上になり、工程を選ばなくても押せます（選んでいない時は「未振り分け」に入ります。写真を先に入れて、あとで振り分けるのが基本です）。その下の「＋ 工程を追加」のすぐ下に、工程のボタンと写真の一覧が続けて並びます。撮影メモは「撮影メモ」の1行にたたみました（押すと開き、開け閉めは次も覚えています）。また、先週の分をまだ送っていない時は、③に「どの週の報告として送りますか」が出ます。送る週（今週・先週…）を選ぶと、その週の写真だけが出て、選んだ週の報告として送れます。前の週の写真は「前の週の写真」にたたんであり、「この週の報告に入れる」で今選んでいる週に入れることもできます。未報告の週が無い時は、今までどおりです" },
  { date: "2026-11-06", type: "fix", text: "報告まわりの細かい不具合を直しました：振り分けていない写真が「報告済みにする」「アプリ外で報告」で報告済みになることがあった、写真なしで送った報告が過去の報告で「写真削除済み」と出て取り消せなかった、お客様名の欄に「必須」と出ていた、①で写真を振り分けると②で打っている途中のキーボードが閉じた、別の現場に切り替えても前の現場の工程が選ばれていた、別の端末で入れたお客様名が届かなかった" },
  { date: "2026-11-06", type: "feature", text: "項目のチェックが全部済んだ時、チェックポイントの上に緑の「COMPLETE！」の帯が出るようにしました。項目のボタンも済んだものは緑になり、工程の項目が全部済むと工程名にも ✓ が付きます" },
  { date: "2026-11-06", type: "feature", text: "報告タブの「① 写真を入れる」を作り直しました。①の一番上に今週の工程のボタンが並び、工程を選んで「撮る」「取り込む」と、その工程に入ります。工程が分からない写真は「未振り分け」で入れておけます。その下に今週入れた写真が全部並ぶので、工程のボタンを選んで写真を押すと振り分けられます（右上の虫めがねで拡大）。未振り分けの写真が残っていると送れません。一番下の「今週は報告なし」「ほかの記録のしかた」は、押せるボタンの見た目にしました" },
  { date: "2026-11-06", type: "feature", text: "写真が無い週も、週の報告を送れるようにしました。報告タブで、工程の様子（完了・作業中などと一言）か来週の予定を1つ書いて「写真なしで送る」を押します。写真の用意が間に合わない時に、先に文面だけ送れます（写真はふだんどおり入れるのが基本です）" },
  { date: "2026-11-04", type: "feature", text: "現場の登録・変更に「お客様名（メールの宛名）」を足しました（任意）。入れておくと、お客様への報告メールの宛名に使われます。名前だけを入れてください（メールアドレスや電話は書かない）。今の現場は「現場の管理」の「変更」から入れられます" },
  { date: "2026-11-02", type: "fix", text: "報告タブの写真で、「お客様にも」の札が途中で改行されないようにしました。写真の右上の四角（押しても意味のない表示）をなくしました。送らない写真は、押すと薄くなって「送らない」と出ます" },
  { date: "2026-11-01", type: "fix", text: "新しい報告タブの細かい不具合を直しました：更新前に入れた今週の写真が「送らない」になっていた、「アプリ外で報告」を取り消すと写真が送れなかった、取り消した週が報告済みのまま残ることがあった、報告を書いている途中に画面が作り直されてキーボードが閉じることがあった" },
  { date: "2026-11-01", type: "fix", text: "同じ人が PC と iPhone など2台で使っている時、報告を送っていない方の端末で、報告済みの週が「遅れ」と出ていたのを直しました（報告した端末が新しい版で一度同期すると直ります）" },
  { date: "2026-11-01", type: "feature", text: "報告タブを「今週の報告」1枚の流れに作り直しました。上から ① 写真を入れる（必須：「撮る」「取り込む」を押して、先に工程を選び、撮影メモを見ながらまとめて入れます。工程は前回の続きから選ばれていて、あとで写真ごとに選び直せます）② 工程ごとの様子（任意：「完了・一部完了・作業中」を1タップと一言。書いておくと、お客様への報告メールにそのまま使えます）③ 送る（来週の予定を書いて「N 枚を送る」。写真以外にやったこと・上司へのメモは「＋ 書き足す」から）。入れた写真は最初から全部送り、送らない写真だけ押して外します。「今週は報告なし」は一番下にあります。報告の中の工程のページはなくなり、写真タブは見返す・保存する専用になりました（「送る写真に入れる」は報告タブの流れに変わりました）" },
  { date: "2026-10-30", type: "fix", text: "チェックを付けた直後に工事番号を入れると、上司の見守りや朝のまとめに、番号なしの同じ現場が残って2つ並ぶことがあるのを直しました（現場ナビの画面や記録には影響ありません）" },
  { date: "2026-10-22", type: "fix", text: "同じ現場の人がチェックや品質写真を付けた時、ホームと写真要の一覧にもすぐ反映されるようにしました。「済み」を外した時に「済みにしました」と出ていたのを直しました" },
  { date: "2026-10-17", type: "feature", text: "週の報告を送ったあとの「お客様メール用の写真」の案内を分かりやすくしました（上司への報告はそこで済み、PC でメールを作るなら保存は不要）。慣れたら「次から出さない」で出さないようにできます（設定の「週の報告」で戻せます）" },
  { date: "2026-10-16", type: "feature", text: "同じ現場（同じ工事番号）の人がチェックを付けたり品質写真を撮ったりしていたら、自分の画面でも「済み」として数えるようにしました（工程の✓完了・ホームの進み具合と次の項目・撮り忘れ・写真要の一覧）。相手のチェックは薄い✓で「○○さんが確認済み」と出ます。自分でも確かめたい時は、今までどおり自分で付けられます。チェックの記録は付けた本人のものだけで、上司の見守りの人ごとの進み具合も本人の分だけです" },
  { date: "2026-10-13", type: "feature", text: "報告の「今週のこの工程」の入力例に、検査の種類（社内検査・JIO検査）と、写真が何の状態か（例：塗った後）の書き方を足しました。書いておくと、お客様への報告メールの下書きが正確になります" },
  { date: "2026-10-13", type: "fix", text: "過去の報告の写真を保存した時の名前が、Box に送った名前と違うことがあるのを直しました（前の版で送った報告・送るのを取りやめたあとに報告済みにした時）" },
  { date: "2026-10-13", type: "feature", text: "週の報告で送る写真の名前に、マニュアルの項目名を入れるようにしました（項目ページから撮った報告写真と、品質写真。例：現場_基礎_鎮物の埋設_1005_01）。Box で名前から何の写真かを探せます。これまでに送った写真の名前は変わりません" },
  { date: "2026-10-13", type: "feature", text: "週の報告を送ったあとに、お客様メール用の写真をそのまま保存できるようにしました（iPhone は「\"ファイル\"に保存」を選ぶと「写真01_…」の名前が残ります）。報告の工程ページと「使い方」・案内の説明を、「お客様にも／上司だけ」に合わせて直しました" },
  { date: "2026-10-13", type: "fix", text: "「お客様メール用の写真を保存」で、送ったあとに工程を変えたり写真を消したりしても、下書きの「写真01」と同じ名前・番号で保存するようにしました。写真の下の「お客様にも」の札をなぞった時に、写真の選択が切り替わってしまうのを直しました" },
  { date: "2026-10-13", type: "feature", text: "報告で送る写真に「お客様にも／上司だけ」を付けられるようにしました（写真の下の札を押すと切り替わります。最初は「お客様にも」）。上司にだけ見せたい細かい写真も送れます。お客様への報告メールの下書きには「お客様にも」の写真だけを使います。過去の報告の画面に「お客様メール用の写真を保存」を付けました（下書きと同じ「写真01」からの順で保存します）" },
  { date: "2026-10-12", type: "fix", text: "PC で、ホームの右上の「使い方」「お知らせ」「設定」のボタンが押しにくかったのを直しました" },
  { date: "2026-10-12", type: "feature", text: "PC で、工程の並びなど横に並んだ欄を動かしやすくしました。欄の上でマウスのホイールを回すと横に動きます。工程の並びと写真の工程の欄には、左右に ◀ ▶ も出ます（まだ続きがある方だけ）" },
  { date: "2026-10-12", type: "fix", text: "細かい点を直しました（古いバックアップを戻した時に「該当なし」にしたチェックが付き直ることがある、「済み」にした工程を該当なしにする時の確認の文、マニュアル改訂でチェックが足された工程に「済み」の印が残る）" },
  { date: "2026-10-12", type: "feature", text: "チェックポイントが無い工程（2F建て方・左官工事など）に「済みにする」ボタンを付けました。押すと工程の並びに✓が付き、ホームの「次の項目」も先に進みます（もう一度押すと戻せます）" },
  { date: "2026-10-12", type: "fix", text: "マニュアルの新しい版を受け取った時に、「該当なし」「撮影不要」にしていたチェックが元に戻ってしまうのを直しました。この版を開いた時点で、元の「該当なし」「撮影不要」に戻ります" },
  { date: "2026-10-12", type: "feature", text: "メモを書く時に「マニュアルに反映してほしい」を選べるようになりました（合言葉を入れた人）。マニュアル改訂の担当に、改訂の候補として届きます。マニュアルの新しい版が出た時は、ホームの「やること」に出るようにしました" },
  { date: "2026-10-11", type: "feature", text: "お知らせを「新しい機能」と「直したこと」のタブに分けました。新しいお知らせの数は、タブの横に出ます" },
  { date: "2026-10-11", type: "fix", text: "現場がたくさんある時もチェックの記録を送れるようにしました（30現場ずつ送る）。「使い方」の工事番号の説明を直しました" },
  { date: "2026-10-11", type: "fix", text: "合言葉を入れている人には、ホームの「やること」に「上司からの返信・宿題を取り込む（Box から）」を出さないようにしました（返信・宿題は自動で届きます）" },
  { date: "2026-10-11", type: "fix", text: "工事番号を必須にしました（分からない時は空のまま登録して、あとで入れられます）。現場を登録しただけでも、一緒に担当する人に「追加する」が出るようにしました。「使い方」の説明を直しました" },
  { date: "2026-10-11", type: "fix", text: "現場の共有の細かい点を直しました（完工した現場・自分の写しを消した現場・番号を変えた現場が、また候補に出る）" },
  { date: "2026-10-11", type: "fix", text: "工事番号の英字は大文字にそろえるようにしました（s26492 と入れても S26492 として扱います。同じ現場の人とのつながりが、打ち間違いで切れないように）" },
  { date: "2026-10-11", type: "feature", text: "同じ現場を担当する人同士で、現場の登録を共有できるようになりました（合言葉を入れた人）。他の人が登録した現場の「担当者」にあなたの苗字が入っていると、ホームの「やること」に出て、「追加する」で同じ現場名・工事番号のまま自分の現場にできます。自分で登録する時に、他の人がもう登録している工事番号を入れると、名前をそろえるか聞きます" },
  { date: "2026-10-11", type: "fix", text: "名前の見分けで、同じ苗字の別の人（「木村 考宏」と「木村 太郎」）を同じ人にしないようにしました" },
  { date: "2026-10-11", type: "fix", text: "現場を切り替えた時の不具合を直しました（電話・LINEのやりとりの書きかけが切り替えた先の現場に保存される、工程タブで切り替えると前の現場で見ていた項目が開く、同期の取り込みと重なると別の現場のチェックが混ざることがある）。自分の別の現場と同じ工事番号を入れた時は確かめるようにしました" },
  { date: "2026-10-11", type: "fix", text: "ホームの「次に見る項目」が、今の現場ではなく別の現場で最後に見た項目になっていたのを直しました（今の現場で最後に見た項目から続きが出ます）" },
  { date: "2026-10-11", type: "fix", text: "「使い方」・設定・初回の案内の説明を、今の機能に合わせました（合言葉でできること、Box への直接送信、写真の通り道）" },
  { date: "2026-10-11", type: "fix", text: "Box へ直接送る時の不具合を直しました（1枚送れないと「送っています」の表示が消えなくなる、電波が切れた時に同じ報告が二重に届くことがある、途中から送り直すと古い報告が届くことがある）。名前の見分けを、林と林田のような別の人を同じにしないように直しました" },
  { date: "2026-10-11", type: "fix", text: "初めて開いた時の案内の文を、今の使い方に合わせました（送り先は最初から入っている、マニュアルは合言葉で受け取る、報告は「送信する」）" },
  { date: "2026-10-11", type: "feature", text: "名前の欄を「苗字」と「名前」に分けました。チェックや上司とのやりとりは苗字で見分けます（名前は任意）。前に「苗字 名前」と空白で区切って入れていた人は、自動で分けました" },
  { date: "2026-10-11", type: "fix", text: "名前は苗字だけで登録してもらうよう、案内と説明を直しました（合言葉の名前と合わせるため）" },
  { date: "2026-10-11", type: "feature", text: "合言葉を入れている人は、週の報告と上司への知らせを、メールを使わずにアプリから直接 Box に送れるようになりました（「送信する」を押すだけ。宛先の貼り付けは要りません）。写真が多い時は、かかる時間の目安を出します。送れなかった時は、もう一度押すと今まで通りメールで送れます" },
  { date: "2026-10-11", type: "fix", text: "細かい点を直しました（自分で自分に返した「確認しました」が新着に出る、マニュアル受け取り中に案内の吹き出しが押せる、受け取りに失敗した時の説明が原因と合わない）" },
  { date: "2026-10-11", type: "fix", text: "「使い方」の「はじめに」を、合言葉 → マニュアルを受け取る、の順に直しました" },
  { date: "2026-10-10", type: "feature", text: "マニュアルを「合言葉で受け取る」ボタンで取り込めるようになりました（設定の「マニュアル」。Box でファイルを探して選ばなくて済みます。約30MB なので Wi-Fi で）" },
  { date: "2026-10-10", type: "fix", text: "上司が自分の現場も持つ時（同じ合言葉で見守りも使う時）、自分の気づき・疑問への返信や「確認しました」、自分への宿題が届かなかったのを直しました" },
  { date: "2026-10-10", type: "fix", text: "現場の登録で、工事番号の印を「必須」から「なるべく」に直しました（空でも登録できます。入れると上司の画面や同じ現場の人とつながります）" },
  { date: "2026-10-10", type: "feature", text: "「使い方」と設定に「質問・要望を送る」を付けました。分からないこと・こうしてほしいこと・うまく動かないことを、その場で木村に送れます" },
  { date: "2026-10-10", type: "fix", text: "初めて開いた時の案内に「合言葉」を足しました。「使い方」と送信画面の説明も直しました（お客様メールの下書きは、送る前に必ず人が確認します）" },
  { date: "2026-10-10", type: "fix", text: "「使い方」を今の機能に合わせて書き直しました（合言葉でできること、チェックの同期、上司への届き方、データについて）。工事番号が空の時の説明も直しました" },
  { date: "2026-10-10", type: "fix", text: "報告済みにした時に、報告の要約をすぐ上司に送るようにしました（今までは次に開いた時）" },
  { date: "2026-10-10", type: "feature", text: "チェックの同期で、最近の報告の要約（期間・工程の様子・来週の予定・写真の枚数。写真そのものは送りません）も送るようにしました。上司がスマホの見守りで現場の状況を見られます" },
  { date: "2026-10-10", type: "fix", text: "チェックの同期の細かい点を直しました（同期の取り込み中に付けたチェックが消えることがある、工事番号を変えた時に古い番号の記録が残る）" },
  { date: "2026-10-10", type: "fix", text: "チェックの同期まわりを直しました（消した現場・消したメモが同期で戻ってくる、写真の無い端末から同期すると上司の画面の品質写真の数が減る）" },
  { date: "2026-10-10", type: "feature", text: "チェックの同期で、段階ごとの進み具合も送るようにしました。上司の見守りで、週の報告を待たずに今の進み具合が見られます" },
  { date: "2026-10-10", type: "feature", text: "チェックの記録を同期できるようになりました（合言葉を入れた人）。同じ人の PC とスマホの進み具合がそろい、同じ現場（同じ工事番号）の他の人が付けたチェックには「○○さんが確認済み」と出ます（自分のチェックにはなりません）。写真は同期しません。開いた時に自動で、設定の「今すぐ同期」でも動きます" },
  { date: "2026-10-10", type: "feature", text: "工程マニュアルの項目ページの「報告写真」から撮った・取り込んだ写真に、その項目を記録するようにしました（お客様への報告メールで、どの場面の写真か分かるように）。報告の工程ページの上に「項目「○○」の写真として残します」と出ます（「外す」で記録しない）。「今週のこの工程」に、一部完了の目安と一言の書き方の例を足しました" },
  { date: "2026-10-09", type: "feature", text: "PC（Edge・Chrome）で開いた時、「Boxへ送信」・上司への知らせ・完工の知らせは、Box Drive の「社内報告」フォルダに直接保存するようにしました（PC では共有画面が出ないため。初回だけフォルダを選びます）。iPhone はこれまで通り共有画面から送ります" },
  { date: "2026-10-08", type: "feature", text: "工程の段階を開くと、その現場でその段階を最後に見ていた項目が開くようになりました（毎回最初の項目に戻らない）。「工程」タブの上の「続きから」で、前回見ていた項目にすぐ戻れます" },
  { date: "2026-10-08", type: "feature", text: "品質写真を1つのチェックに何枚でも残せるようになりました（撮り直しで前の写真が消えません）。2枚以上あるとカメラの右下に枚数が出ます。押すと一覧が出て、撮影・写真から追加（まとめて選べます）・1枚ずつの削除ができます" },
  { date: "2026-10-08", type: "feature", text: "報告の工程のページの「今週のこの工程」で、改行して書けるようにしました" },
  { date: "2026-10-08", type: "fix", text: "ホームの「やること」に、どの現場の話か（全体の話か）を行の頭に出すようにしました" },
  { date: "2026-10-08", type: "fix", text: "写真タブで写真を選んだ時、下の操作ボタンに写真の選択マークが透けて見えていたのを直しました" },
  { date: "2026-10-07", type: "fix", text: "お客様への報告メールの材料まわりを直しました（入力中に宿題が届くと宿題が消えることがある、「アプリ外で報告」「今週は報告なし」にした週の材料が次の週に残る）" },
  { date: "2026-10-07", type: "feature", text: "報告に「お客様への報告メールの材料」を書けるようになりました。工程のページで「完了・一部完了・作業中」と一言、送信の画面で「写真以外で今週やったこと」「来週の予定・お客様への連絡」を入れられます（どれも任意）。今までのメモは「上司へのメモ」になりました" },
  { date: "2026-10-05", type: "fix", text: "設定の「上司とのやりとり」の説明を直しました（合言葉は木村からもらってください）" },
  { date: "2026-10-05", type: "fix", text: "上司とのやりとりまわりを直しました（届いた返信が消えることがある、書きかけのメモが消える、合言葉なしの人の書き足しが上司に届かない、など）" },
  { date: "2026-10-05", type: "feature", text: "上司とのやりとりが、すぐ届くようになりました（設定の「上司とのやりとり」で合言葉を入れた人）。疑問・やりとりは週の報告を待たずに上司に届き、上司からの返信と宿題は開いた時に自動で受け取ります。疑問には「書き足す」で返事を続けられます（文字だけ。写真はこれまで通り報告で）" },
  { date: "2026-10-04", type: "fix", text: "報告の取り消しまわりを直しました（取り消せるのは一番新しい報告だけ、写真付きの「アプリ外で報告」を取り消しても写真が残る、済んだ週に追加で送った写真も報告済みにできる）。やりとりの書きかけが消えることがあったのも直しました" },
  { date: "2026-10-04", type: "feature", text: "その週の報告が済んでいる時は、報告タブの下のボタンが「✓ 今週は報告済み」になります。送り間違えた時は、そこか「過去の報告」から報告を取り消して、写真を「送る写真」に戻して送り直せます（上司の画面では新しい方に置き換わります）" },
  { date: "2026-10-04", type: "feature", text: "電話やLINEで聞いたこと・業者に頼んだことを「やりとり」として残せるようになりました（工程マニュアルの項目の「電話・LINEのやりとりを残す」から）。相手は次から候補で選べます。写真はLINEにある印か、アプリの写真を指すだけなので二重に保存しません。業者の返事待ちはホームの「やること」に出ます" },
  { date: "2026-10-04", type: "fix", text: "バックアップを戻した時に、「該当なし」で外したチェックが戻ってきてしまうのを直しました。宿題を済にした直後は「元に戻す」で取り消せます。品質写真で最後のチェックが付いた時も「完了」をお知らせします" },
  { date: "2026-10-04", type: "feature", text: "班の打合せで上司が決めた「宿題」を受け取れるようになりました。上司からの返信と一緒に取り込むと、ホームの「やること」に期限付きで出ます。押して「済にする」と、次の報告で上司に届きます" },
  { date: "2026-10-04", type: "fix", text: "事前準備にチェックを入れただけで、まだ撮れない写真が「撮り忘れ」に出ていたのを直しました。チェックの右のボタンも「該当なし」「撮影不要」と書き分けました" },
  { date: "2026-10-04", type: "feature", text: "作業手順の「事前準備」に進み具合（2/6）を出し、全部そろうと「✓ 準備OK」、作業手順タブにも ✓ が付くようにしました（工程の完了には含めません）" },
  { date: "2026-10-04", type: "fix", text: "項目名の右の「該当なし」も、押すと付けていたチェックが外れるようにしました（外れる件数を確認してから切り替わります）" },
  { date: "2026-10-03", type: "fix", text: "チェックを付けた後に「なし」にすると、チェックが付いたまま灰色になっていたのを直しました（なしにするとチェックは外れます）" },
  { date: "2026-10-03", type: "feature", text: "チェックが全部済んだ工程に「✓ 完了」が付くようにしました（工程ページ・段階のカード）。写真要の一覧も、全部撮れた工程に「✓ 撮影済み」が出ます" },
  { date: "2026-10-03", type: "feature", text: "チェックポイントごとに「なし」（この現場には無いチェック）を付けられるようにしました。灰色になり、進み具合・写真要の数から外れます" },
  { date: "2026-10-03", type: "feature", text: "長い現場名は、途中で切らずに2行まで折り返して表示するようにしました（2行に入らない時は少し小さくします）" },
  { date: "2026-10-03", type: "feature", text: "報告の工程ページに「全部選ぶ」を付け、写真を指で横になぞるとまとめて選べるようにしました（写真タブも同じ）。品質写真のカメラから「撮影不要」も選べます。使い方のページと最初の案内を、今の画面に合わせて書き直しました" },
  { date: "2026-10-03", type: "fix", text: "報告済みにするのは「送る写真」に選んで送った写真だけになりました（選ばなかった写真は次の報告に残ります）。送信のあとの日付の画面はなくなりました。休工・再開・完工・報告なしの週は、その場で上司（見守り）に知らせられるようにしました" },
  { date: "2026-10-03", type: "feature", text: "設定に「表示の色」を付けました（端末と同じ／ライト／ダーク）。ダークの色も見やすく作り直しました" },
  { date: "2026-10-03", type: "feature", text: "「報告済みにする」を押すと、「アプリから送った」「アプリ外で報告した」「今週は報告なし」から選べるようにしました" },
  { date: "2026-10-03", type: "feature", text: "報告タブの週の欄に「アプリ外で報告済み」「今週は報告なし」を付けました（別の方法で報告した週・自分は担当しない週など）。現場の管理に「写真を片付ける」を付けました（その現場の写真をバックアップに書き出してから、写真データだけ消します。チェック・メモの記録は残ります）" },
  { date: "2026-10-03", type: "feature", text: "現場を完工にする時に、確認と完工日の記録をするようにしました。「完工を上司に知らせて完了」を選ぶと、Boxに完工の知らせが届き、見守りで完工済みと分かります。設定と現場の管理で、現場ごとに使っている容量が見られます" },
  { date: "2026-10-03", type: "feature", text: "現場を「休工」にできるようにしました（ホームの今の現場のカードから）。休工中は報告の遅れに数えず、ホームでは薄く表示します。工程マニュアルの「この現場ではこの項目はない」を、項目名の右の「該当なし」に移し、工程タブから「写真要の一覧」を開けるようにしました" },
  { date: "2026-10-03", type: "feature", text: "報告の期間を「週（月〜土）」で表示するようにしました。報告は金曜から翌週の月曜まで（遅くとも火曜）。月・火曜は、先週の報告がまだなら先週の分が出ます。報告が遅れている週があると、ホームの「やること」に出ます" },
  { date: "2026-10-03", type: "feature", text: "「写真要の一覧」を追加しました。マニュアルで写真が必要なチェックを工程順に並べ、撮った・まだ・撮り忘れが一目で分かります（写真タブの「写真要の品質写真」、ホームの「撮り忘れ」から）。この現場では撮らなくてよいものは「不要」にすると、数から外れます" },
  { date: "2026-10-02", type: "fix", text: "写真が「？」になって見えなくなる不具合の原因を直しました（写真の画像と、送る・報告済みなどの印を別々に保存するようにしました）。使っている途中でアプリが勝手に読み込み直されることも無くなりました（新しい版はホームに戻った時に切り替わります）" },
  { date: "2026-10-02", type: "fix", text: "報告を送った日の後から付けたチェックやメモが、次の報告に入らないことがある不具合を直しました" },
  { date: "2026-10-02", type: "feature", text: "写真タブに見出しの絵を付けました（工程・報告タブとそろえました）" },
  { date: "2026-10-02", type: "feature", text: "工程マニュアルの画面を短くしました。メモは「メモを書く」を押すと書けます。「この項目のポイント」と「撮影ガイド」は見出しを押して開け閉めでき、閉じた状態は次も覚えています" },
  { date: "2026-10-02", type: "feature", text: "写真が読み込めない時は「？」ではなく「読み込めません」と出すようにしました。設定の「写真の点検」で、読み込めない写真が無いか確かめられます" },
  { date: "2026-10-02", type: "fix", text: "撮影中にアプリが読み込み直されて写真が保存されなかった時は、そのことをお知らせして、撮影していた項目・工程のページを開くようにしました。建物の種類の絵も新しくしました" },
  { date: "2026-10-02", type: "feature", text: "現場に「完成イメージ」（完成予想CG・パースなど）の画像と、建物の種類を登録できるようにしました。ホームの現場の写真に出ます。画像はこのiPhoneの中だけに保存し、報告では送りません" },
  { date: "2026-10-02", type: "feature", text: "ホームの「やること」に、2週間以上報告していない現場が出るようにしました" },
  { date: "2026-10-02", type: "feature", text: "現場に「記録を始めた工程」を登録できるようにしました。途中から担当する現場やアプリを入れる前から進んでいる現場は、そこより前の工程を「導入前」として扱い、進み具合や撮り忘れに数えません（「現場の情報を変更」から）" },
  { date: "2026-10-02", type: "feature", text: "ホームを作り直しました。担当現場が全部並び、それぞれ今どの工程かが分かります。その下に「やること」（上司からの返信・報告日・撮り忘れの品質写真）と「次に見る項目」が出ます。6つの工程は下の「工程」タブから開けます" },
  { date: "2026-10-02", type: "feature", text: "現場に「工事番号」と「担当者（苗字）」を登録できるようにしました。同じ現場を二人で担当する時に、上司の画面で一つの現場としてまとめて見られます。登録済みの現場は「現場の管理」→「現場の情報を変更」から入れてください" },
  { date: "2026-10-02", type: "feature", text: "気づき・疑問メモは、書く前に種類（疑問／気づき／職人さんの要望）を選ぶようにしました。上司に答えてほしい時は「疑問」を選んでください" },
  { date: "2026-10-02", type: "feature", text: "報告の送り先（Boxのアドレス）を最初から入れました。設定での入力は不要です。報告のファイル名に、送った人の名前が入るようにしました" },
  { date: "2026-10-02", type: "feature", text: "上司からの返信を受け取れるようになりました。ホームの「上司からの返信」→「返信を取り込む」で、Boxの「返信」フォルダのファイルを選ぶと、気づき・疑問メモの下に返信が表示されます" },
  { date: "2026-10-02", type: "feature", text: "報告に、6つの工程の進み具合と、疑問を解決済みにしたことも入るようにしました（上司が報告をまとめて見られる仕組みの準備です）" },
  { date: "2026-10-01", type: "feature", text: "工程タブの最初の画面を見やすくしました。6つの工程ごとに、今の現場のチェックと品質写真の進み具合が大きく出ます" },
  { date: "2026-10-01", type: "feature", text: "「疑問」のメモに「回答待ち／解決済み」を付けられるようにしました。報告にも状態が入ります" },
  { date: "2026-10-01", type: "feature", text: "マニュアル改訂に備えて、チェックに固定の番号を付けました。新しいマニュアル（2026版の再配布分）を取り込むと、今までのチェックと品質写真はそのまま引き継がれます" },
  { date: "2026-10-01", type: "feature", text: "工程マニュアルの並びを変えました。開いてすぐ「チェックポイント」と品質写真のカメラが出ます。品質写真を撮ると、そのチェックにも自動で印が付きます" },
  { date: "2026-10-01", type: "feature", text: "ホームの「進み具合」をチェックの進み具合に変え、「続きから」を今の現場のすぐ下に出しました。文字とボタンを大きくし、屋外でも見やすくしています" },
  { date: "2026-10-01", type: "feature", text: "Boxへ送信の画面に送る写真の一覧を出し、送信時のメモを報告の記録にも残すようにしました。初回の案内にBoxのアドレスと品質写真の撮り方を足しました" },
  { date: "2026-10-01", type: "feature", text: "工程マニュアルに「気づき・疑問メモ」を追加しました（原本の「気づき・職人さんからの要望」欄）。現場ごとに、いつ・誰が書いたかと一緒に残り、報告にも含まれます" },
  { date: "2026-10-01", type: "feature", text: "写真整理・報告の画面を見やすくしました。写真整理は2列／3列を切り替えられ、写真ごとの「︙」から拡大・工程の変更・削除ができます" },
  { date: "2026-10-01", type: "fix", text: "現場の管理や設定から戻ったとき、工程マニュアルや報告のページが前の現場のまま残ることがある不具合を直しました" },
  { date: "2026-10-01", type: "fix", text: "過去の報告の写真を削除したり品質写真を撮り直したりしたとき、品質写真や報告済みの写真まで消えてしまう不具合を直しました" },
  { date: "2026-10-01", type: "fix", text: "写真タブで、一度「報告に使う」にした写真を外せるようにしました（選ぶと「報告から外す」になります）" },
  { date: "2026-10-01", type: "feature", text: "「記録写真」を「品質写真」に名前を変えました。並びはどこでも「品質（左）・報告（右）」にそろえています" },
  { date: "2026-10-01", type: "feature", text: "ホームに「写真整理」の入口を戻しました。工程タブでは、今の現場のチェックと品質写真の進み具合が分かるようにしました" },
  { date: "2026-10-01", type: "feature", text: "現場をアプリ全体で1つにまとめました。ホームの「今の現場」や各画面の上の欄から切り替え・追加ができ、「現場の管理」で名前の変更・完了・削除ができます" },
  { date: "2026-10-01", type: "feature", text: "写真タブを今の現場のアルバムにしました。品質写真・報告写真が全部見え、写真要の記録がどれだけ撮れているかも分かります。選んで「報告に使う」「工程で仕分け」「保存」「削除」ができます" },
  { date: "2026-10-01", type: "feature", text: "報告タブを工程ごとのページにしました。撮影メモと注意文を見ながら報告写真を撮り・取り込み、送る写真を選べます。工程マニュアルの「この工程の報告写真」からも開けます" },
  { date: "2026-10-01", type: "feature", text: "品質写真を、写真ライブラリからも選べるようにしました" },
  { date: "2026-10-01", type: "feature", text: "初めて使う人向けに、画面の場所を照らして案内する「使い方の案内」を付けました（設定・使い方からいつでも見られます）" },
  { date: "2026-10-01", type: "feature", text: "設定にバックアップを追加しました。登録情報・チェックの記録・写真から選んで書き出し、機種変更のときに戻せます" },
  { date: "2026-10-01", type: "feature", text: "Boxへ送る報告に、期間中に付けたチェック（誰が・いつ）を含めるようにしました" },
  { date: "2026-10-01", type: "feature", text: "違う工程で撮った写真を、あとから正しい工程に変更できるようにしました" },
  { date: "2026-10-01", type: "feature", text: "初めて開いたときに、お名前の登録を案内するようにしました（チェックの記録に名前が残ります）" },
  { date: "2026-10-01", type: "feature", text: "写真を「品質写真（マニュアル用）」と「報告写真（お客様向け）」に分け、それぞれの撮影メモを色付きのラベルで表示するようにしました" },
  { date: "2026-10-01", type: "feature", text: "工程マニュアルの「写真要」のチェック横にカメラを付けました。撮ると写真が表示され、タップで確認・撮り直し・削除ができます" },
  { date: "2026-10-01", type: "feature", text: "写真を削除できるようにしました（報告の写真一覧で長押し、または選んで「削除」）" },
  { date: "2026-10-01", type: "fix", text: "チェックを付けると画面が一番上に戻ってしまう不具合を直しました" },
  { date: "2026-10-01", type: "fix", text: "一部の工程で、中身のない「□」だけのポイントが表示される不具合を直しました（最新のマニュアルを取り込むと反映）" },
  { date: "2026-10-01", type: "feature", text: "会社のロゴを表示するようにしました（ホームの一番下と設定。最新のマニュアルを取り込むと表示されます）" },
  { date: "2026-10-01", type: "feature", text: "工程の検索を追加しました。ホームと工程タブの検索欄から、工程名やチェック項目の言葉で探せます（ひらがな可、「建て方」でも上棟が見つかります）" },
  { date: "2026-10-01", type: "feature", text: "工程マニュアルを見やすくしました。項目ごとに概要・ポイント・チェックポイント・作業の流れ・参考図を表示し、現場ごとにチェックを記録できます（マニュアルを最新版に取り込み直してください）" },
  { date: "2026-09-30", type: "feature", text: "お知らせと使い方のページを追加しました（ホーム右上のベルと？マーク）" },
  { date: "2026-09-30", type: "feature", text: "「現場ナビ」として公開しました。工程ごとのマニュアル閲覧、写真の撮りだめ、報告用の写真選択とBoxへの送信ができます" },
];

// 新しい版が届いても、使っている途中（カメラ・写真選び・メモの入力中など）には読み込み直さない。
// ホームを表示していて、何もしていない時にだけ切り替える。初めて開いた時（前の版が無い時）は読み込み直さない
let swUpdateReady = false;
let swUpdateToasted = false;
function maybeApplyUpdate() {
  if (!swUpdateReady) return;
  const busy = !$("processing").hidden || !$("sheet").hidden || recordTarget || (() => {
    try {
      return !!sessionStorage.getItem("genba-photo-pending-shot");
    } catch (e) {
      return false;
    }
  })();
  if (currentView === "dashView" && !busy && document.visibilityState === "visible") {
    swUpdateReady = false;
    location.reload();
  } else if (!swUpdateToasted) {
    swUpdateToasted = true;
    toast("新しい版が届きました。ホームに戻ると切り替わります");
  }
}
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return;
    swUpdateReady = true;
    setTimeout(maybeApplyUpdate, 300);
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  });
}

/* ---------- 17分類 ---------- */
// 写真機能で使う分類だけをアプリに持つ。マニュアル本文と撮影ガイドの文面は社内データなので
// アプリには入れず、マニュアルパック(JSON)の取り込み時に guide を上書きする（空欄なら画面に出さない）
const PROCESSES = [
  { id: "p01", no: 1, name: "解体・仮設準備", short: "解体仮設", guide: "" },
  { id: "p02", no: 2, name: "地盤・基礎工事", short: "基礎", guide: "" },
  { id: "p03", no: 3, name: "足場工事", short: "足場", guide: "" },
  { id: "p04", no: 4, name: "大工工事（建方・上棟）", short: "建方上棟", guide: "" },
  { id: "p05", no: 5, name: "大工工事（屋根下地）", short: "屋根下地", guide: "" },
  { id: "p06", no: 6, name: "大工工事（外壁下地・断熱）", short: "外壁下地断熱", guide: "" },
  { id: "p07", no: 7, name: "大工工事（内部下地）", short: "内部下地", guide: "" },
  { id: "p08", no: 8, name: "大工工事（造作・建具）", short: "造作建具", guide: "" },
  { id: "p09", no: 9, name: "屋根仕上げ工事（板金）", short: "屋根板金", guide: "" },
  { id: "p10", no: 10, name: "電気・設備配管工事", short: "電気設備", guide: "" },
  { id: "p11", no: 11, name: "仕上げ：塗装", short: "塗装", guide: "" },
  { id: "p12", no: 12, name: "仕上げ：クロス", short: "クロス", guide: "" },
  { id: "p13", no: 13, name: "仕上げ：床・タイル", short: "床タイル", guide: "" },
  { id: "p14", no: 14, name: "外壁仕上げ", short: "外壁", guide: "" },
  { id: "p15", no: 15, name: "美装・検査", short: "美装検査", guide: "" },
  { id: "p16", no: 16, name: "外構", short: "外構", guide: "" },
  { id: "p17", no: 17, name: "引渡し", short: "引渡し", guide: "" },
];
const PROCESS_MAP = Object.fromEntries(PROCESSES.map((p) => [p.id, p]));
// 工程を選んでいない写真（報告タブの「未振り分け」）は processId が空。送る前に必ず工程を付けるので、Box には届かない
const UNSORTED = "";
const UNSORTED_PROC = { id: UNSORTED, no: 98, name: "未振り分け", short: "未振り分け", guide: "" };
function processOf(id) {
  if (!id) return UNSORTED_PROC;
  return PROCESS_MAP[id] || { id, no: 99, name: "（不明な工程）", short: "不明", guide: "" };
}

/* ---------- 6つの大分類（画面の入口） ---------- */
// 17分類を現場の流れに沿って6つにまとめたもの。工程画面のカードとステッパーに使う
const GROUPS = [
  { id: "g1", name: "基礎", sub: "着工〜基礎工事", desc: "解体・仮設準備から、地盤・基礎工事までの工程です。", cats: ["p01", "p02"] },
  { id: "g2", name: "上棟", sub: "建て方・構造", desc: "足場を掛け、構造躯体の組み立てから屋根の下地までを行います。", cats: ["p03", "p04", "p05"] },
  { id: "g3", name: "外装", sub: "屋根・外壁・サッシ", desc: "外壁の下地・断熱から、屋根と外壁の仕上げまでの工程です。", cats: ["p06", "p09", "p14"] },
  { id: "g4", name: "内装", sub: "大工工事・内装仕上げ", desc: "内部の下地・造作から、塗装・クロス・床の仕上げまでの工程です。", cats: ["p07", "p08", "p11", "p12", "p13"] },
  { id: "g5", name: "設備", sub: "電気・給排水・設備", desc: "電気配線、給排水・暖房・換気の配管と器具の取付けです。", cats: ["p10"] },
  { id: "g6", name: "引渡し", sub: "完了検査・引渡し", desc: "美装・各種検査・外構を経て、お引渡しまでの工程です。", cats: ["p15", "p16", "p17"] },
];
function groupOf(gid) {
  return GROUPS.find((g) => g.id === gid) || GROUPS[0];
}
function groupOfProcess(pid) {
  return GROUPS.find((g) => g.cats.includes(pid)) || GROUPS[0];
}

// 大分類のイラスト（GPT生成の透過画像を余白カット・縮小して art/ に置いたもの。元画像は現場訪問マニュアルアプリ/design/）
function groupArt(g, h = 56) {
  return `<img src="art/${g.id}.webp?v=1" alt="" style="height:${h}px" decoding="async">`;
}

/* ---------- アイコン ---------- */

function icon(paths, size = 22, width = 2) {
  return (
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" ` +
    `stroke-linecap="round" stroke-linejoin="round" width="${size}" height="${size}" aria-hidden="true">` +
    paths +
    "</svg>"
  );
}
const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  camera: '<path d="M5 7h2l2-3h6l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2"/><circle cx="12" cy="13" r="3.5"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-9 9"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  building: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16"/><path d="M15 9h4a1 1 0 0 1 1 1v11"/><path d="M8 8h3M8 12h3M8 16h3M3 21h18"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13v2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  grid2: '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.5"/>',
  grid3: '<path d="M3.5 3.5h4.5v4.5H3.5zM9.75 3.5h4.5v4.5h-4.5zM16 3.5h4.5v4.5H16zM3.5 9.75h4.5v4.5H3.5zM9.75 9.75h4.5v4.5h-4.5zM16 9.75h4.5v4.5H16zM3.5 16h4.5v4.5H3.5zM9.75 16h4.5v4.5h-4.5zM16 16h4.5v4.5H16z"/>',
  dotsV: '<circle cx="12" cy="5.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="18.5" r="1.3" fill="currentColor"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>',
  reply: '<path d="M10 9V5l-7 7 7 7v-4c5 0 8 1.5 11 5-1-6-4-11-11-11z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.3" r="0.6" fill="currentColor"/>',
  folder: '<path d="M3.5 6.5a1.5 1.5 0 0 1 1.5-1.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M4.5 19.5h15"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  camSmall: '<path d="M5 7h2l2-3h6l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2"/><circle cx="12" cy="13" r="3.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  checkSquare: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 12l3 3 5-6"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.2-2.4 3.7"/><circle cx="12" cy="17.2" r="0.6" fill="currentColor"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/><path d="M11 13l9-9"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  report: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
};

/* ---------- 日付 ---------- */

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];
function pad2(n) {
  return String(n).padStart(2, "0");
}
function toDateKey(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function todayKey() {
  return toDateKey(new Date());
}
function keyToDate(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function addDays(key, n) {
  const d = keyToDate(key);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
}
function daysBetween(a, b) {
  return Math.round((keyToDate(b) - keyToDate(a)) / 86400000);
}
function fmtDate(key) {
  const d = keyToDate(key);
  return `${d.getMonth() + 1}/${d.getDate()}(${WEEKDAYS[d.getDay()]})`;
}
function fmtMMDD(key) {
  return key.slice(5, 7) + key.slice(8, 10);
}

/* ---------- IndexedDB ---------- */

const DB_NAME = "genba-photo";
const DB_VERSION = 5; // v2: マニュアルパック用の manualPages / meta、v3: 現場ごとのチェック記録 checks、v4: 写真の画像を images に分ける、v5: 標準施工手引書の図 tebikiPages
// 写真の画像（blob / thumb）は images に、印や工程などの情報は photos に分けて持つ。
// iPhone（WebKit）では、読み出した写真をそのまま保存し直すと画像データが消えて「？」になることがあるため、
// 画像は写真を作った時に1回だけ書き、印を付ける・外すなどの更新では画像に触らない

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("sites")) db.createObjectStore("sites", { keyPath: "id" });
      if (!db.objectStoreNames.contains("photos")) {
        const s = db.createObjectStore("photos", { keyPath: "id" });
        s.createIndex("siteId", "siteId");
      }
      if (!db.objectStoreNames.contains("reports")) {
        const s = db.createObjectStore("reports", { keyPath: "id" });
        s.createIndex("siteId", "siteId");
      }
      if (!db.objectStoreNames.contains("manualPages")) db.createObjectStore("manualPages", { keyPath: "page" });
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta", { keyPath: "key" });
      if (!db.objectStoreNames.contains("images")) {
        db.createObjectStore("images", { keyPath: "id" });
        // 今までの写真の画像を images に移す（1回だけ）
        const tx = req.transaction;
        const imgs = tx.objectStore("images");
        const cur = tx.objectStore("photos").openCursor();
        cur.onsuccess = () => {
          const c = cur.result;
          if (!c) return;
          const p = c.value;
          if (p.blob || p.thumb) {
            imgs.put({ id: p.id, blob: p.blob || null, thumb: p.thumb || null });
            delete p.blob;
            delete p.thumb;
            c.update(p);
          }
          c.continue();
        };
      }
      if (!db.objectStoreNames.contains("tebikiPages")) db.createObjectStore("tebikiPages", { keyPath: "no" }); // 手引書の図（Blob）。文字は meta の "tebiki"
      if (!db.objectStoreNames.contains("checks")) {
        // key = "<siteId>|<itemId>"。marks は「区分|チェック文」→ {at, by}（後で品質管理に使えるよう、誰がいつ付けたかを残す）
        const s = db.createObjectStore("checks", { keyPath: "key" });
        s.createIndex("siteId", "siteId");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
const dbPromise = openDB();

// 写真の情報に、images の画像（blob / thumb）を付けて返す（同じトランザクションの中で読む）
function attachImages(tx, rows, done) {
  const imgs = tx.objectStore("images");
  let left = rows.length;
  if (!left) return done(rows);
  rows.forEach((p) => {
    const r = imgs.get(p.id);
    r.onsuccess = () => {
      const im = r.result;
      if (im) {
        p.blob = im.blob;
        p.thumb = im.thumb;
      } else if (p.imageRemoved) p.thumb = STORED_MARK;
      if (--left === 0) done(rows);
    };
    r.onerror = () => {
      if (--left === 0) done(rows);
    };
  });
}

async function dbGetAll(store, indexName, key) {
  const db = await dbPromise;
  if (store === "photos") {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(["photos", "images"], "readonly");
      const os = tx.objectStore("photos");
      const req = indexName ? os.index(indexName).getAll(key) : os.getAll();
      req.onsuccess = () => attachImages(tx, req.result || [], resolve);
      req.onerror = () => reject(req.error);
    });
  }
  return new Promise((resolve, reject) => {
    const os = db.transaction(store, "readonly").objectStore(store);
    const req = indexName ? os.index(indexName).getAll(key) : os.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}
async function dbGet(store, id) {
  const db = await dbPromise;
  if (store === "photos") {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(["photos", "images"], "readonly");
      const req = tx.objectStore("photos").get(id);
      req.onsuccess = () => (req.result ? attachImages(tx, [req.result], (r) => resolve(r[0])) : resolve(null));
      req.onerror = () => reject(req.error);
    });
  }
  return new Promise((resolve, reject) => {
    const req = db.transaction(store, "readonly").objectStore(store).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}
async function dbPutMany(store, items) {
  const db = await dbPromise;
  if (store === "photos") {
    // 画像は、まだ images に無い写真（新しく撮った・取り込んだ・バックアップから戻した）の時だけ書く
    return new Promise((resolve, reject) => {
      const tx = db.transaction(["photos", "images"], "readwrite");
      const ps = tx.objectStore("photos");
      const imgs = tx.objectStore("images");
      items.forEach((it) => {
        const { blob, thumb, ...meta } = it;
        ps.put(meta);
        if (blob) {
          const c = imgs.count(it.id);
          c.onsuccess = () => {
            if (!c.result) imgs.put({ id: it.id, blob, thumb: thumb || null });
          };
        }
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    const os = tx.objectStore(store);
    items.forEach((it) => os.put(it));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function dbPut(store, item) {
  return dbPutMany(store, [item]);
}
async function dbClear(store) {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function dbDeleteMany(store, ids) {
  const db = await dbPromise;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store === "photos" ? ["photos", "images"] : store, "readwrite");
    const os = tx.objectStore(store);
    ids.forEach((id) => os.delete(id));
    if (store === "photos") ids.forEach((id) => tx.objectStore("images").delete(id));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/* ---------- 現場・報告期間 ---------- */

async function getSites() {
  const sites = await dbGetAll("sites");
  return sites.sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
}

// 未報告（reportIdなし）の写真が「今回の報告」に入る。日付で切るのではなく
// 報告済みにした時点で紐付けるので、期間の境目で写真が漏れることはない
async function getSitePhotos(siteId) {
  return dbGetAll("photos", "siteId", siteId);
}
// 写真の種別：kind = "report"（お客様向けの報告写真。種別なしの古い写真もこちら）/ "record"（マニュアルが求める品質写真）
function isRecordPhoto(p) {
  return p.kind === "record";
}
// お客様への報告メールにも使う写真か。報告写真は最初から「お客様にも」。上司にだけ見せたい細かい写真は custOff で外す。品質写真は使わない
function isCustomerPhoto(p) {
  return !isRecordPhoto(p) && !p.custOff;
}
// お客様向けの写真を、お客様メールの下書きと同じ順（工程の順 → 撮った順）に「写真01_…」の名前で保存する
async function shareCustomerPhotos(site, photos) {
  // 送った時に残した名前と番号があれば、それを使う（送ったあとに工程を変えた・1枚消した・片付けた時も、下書きの番号とずれないように）
  if (photos.length && photos.every((p) => p.sentName)) {
    const cust = photos.filter((p) => p.sentCustNo).sort((a, b) => a.sentCustNo - b.sentCustNo);
    if (!cust.length) return toast("この報告に、お客様向けの写真がありません");
    const have = cust.filter((p) => p.blob);
    if (!have.length) return toast("お客様向けの写真は片付け済みのため、保存できません");
    if (have.length < cust.length) toast(`片付け・削除した写真 ${cust.length - have.length}枚は除きます（番号はそのまま）`);
    return saveFiles(have.map((p) => new File([p.blob], `写真${pad2(p.sentCustNo)}_${p.sentName}`, { type: "image/jpeg" })));
  }
  const cust = photos.filter(isCustomerPhoto);
  if (!cust.length) return toast("この報告に、お客様向けの写真がありません");
  // 名前は送った時と同じにする（番号は報告の写真全部で振っているので、全部から作ってお客様向けだけ残す）
  toast("前の版で送った報告なので、名前と番号を作り直しています（送ったあとに工程を変えた・片付けた写真があると、Box とずれることがあります）");
  const files = photoFiles(site, photos, { legacy: true }).filter((e) => isCustomerPhoto(e.photo)).map((e, i) => new File([e.file], `写真${pad2(i + 1)}_${e.file.name}`, { type: "image/jpeg" }));
  if (!files.length) return toast("お客様向けの写真は片付け済みのため、保存できません");
  return saveFiles(files);
}
async function saveFiles(files) {
  if (navigator.canShare && navigator.canShare({ files })) {
    try {
      await navigator.share({ files });
    } catch (e) {
      /* キャンセル */
    }
    return;
  }
  files.forEach((f) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}
// 今回の報告に入る写真（報告写真と「報告に使う」を付けた品質写真のうち、まだ報告済みにしていないもの）
function unreported(photos) {
  return photos.filter((p) => !p.reportId && !p.imageRemoved && (!isRecordPhoto(p) || p.forReport));
}

/* ---------- 報告の週 ----------
   工事は月〜土を1週とし（日曜は終わった週の続き）、その週の報告は金曜から翌週の月曜まで（遅くとも火曜）に送る。
   月・火曜は、先週の報告がまだなら先週を対象にする。週の報告は「その週の金曜以降、次の週の金曜より前に報告済みにした」ことで済みとする */
function weekMon(key) {
  return addDays(key, -((keyToDate(key).getDay() + 6) % 7));
}
// 休工：site.pauses = [{ from, to }]（to が空なら休工中）。その週の金曜（報告する日）に休工していた週は、報告しなくてよい
function pausedOn(site, key) {
  return (site.pauses || []).some((p) => p.from <= key && (!p.to || key <= p.to));
}
function isPaused(site) {
  return (site.pauses || []).some((p) => !p.to);
}
async function togglePause(site) {
  site.pauses = site.pauses || [];
  const open = site.pauses.find((p) => !p.to);
  if (open) {
    if (!confirm(`「${site.name}」の工事を再開しますか？`)) return;
    open.to = todayKey();
    toast("工事を再開しました");
    setTimeout(() => notifyStatus(site, { status: "resumed" }, "工事の再開を上司に知らせる"), 300);
  } else {
    if (!confirm(`「${site.name}」を休工にしますか？\n休工中は報告の遅れに数えず、ホームでは薄く表示します。再開する時は同じボタンを押します。`)) return;
    site.pauses.push({ from: todayKey(), to: null });
    toast("休工にしました");
    setTimeout(() => notifyStatus(site, { status: "paused", from: todayKey() }, "休工を上司に知らせる"), 300);
  }
  await dbPut("sites", site);
  await refreshSites();
  rerenderCurrentView();
}

// 週の決まりを入れた週。これより前の週は「遅れ」に数えない（前のやり方で報告していた週が、まとめて遅れに出ないように）
const WEEK_RULE_START = "2026-09-28";
// どの週が報告済みか。週の印（week）がある報告はその週だけ、印の無い古い報告は作った日（金〜翌木）で判断する
// remoteWeeks：別の端末で報告した週（同期で受け取った site.remoteWeeks）
function weekReportedFn(reports, remoteWeeks = []) {
  const tagged = new Set([...(reports || []).map((r) => r.week), ...remoteWeeks].filter(Boolean));
  const untagged = (reports || []).filter((r) => !r.week).map((r) => (r.createdAt ? toDateKey(new Date(r.createdAt)) : r.end)).filter(Boolean);
  return (mon) => tagged.has(mon) || untagged.some((k) => k >= addDays(mon, 4) && k <= addDays(mon, 10));
}
// 報告済みにする時に付ける週：今週の金曜より前で、先週がまだなら先週。それ以外は今週
function tagWeek(site, reports, today = todayKey()) {
  const isReported = weekReportedFn(reports, site.remoteWeeks);
  const thisMon = weekMon(today);
  const prevMon = addDays(thisMon, -7);
  const startMon = weekMon(toDateKey(new Date(site.createdAt || Date.now())));
  if (site.redoWeek) return { mon: site.redoWeek, sat: addDays(site.redoWeek, 5) }; // 取り消した報告の送り直し
  const mon = today < addDays(thisMon, 4) && prevMon >= startMon && !isReported(prevMon) ? prevMon : thisMon;
  return { mon, sat: addDays(mon, 5) };
}

/* ---------- 送る週を選ぶ ----------
   未報告がたまった時に「先週分」を先週の報告として送れるように、③で送る週を選ぶ。
   写真の「報告の週」＝「この週の報告に入れる」で付けた印（sendWeek）、無ければ撮った日の週（月〜土、日曜は前の月曜の週）。
   報告タブの一覧・送る写真は、選んだ週の写真だけ。選んだ週は現場ごとに覚え、送ったら今週に戻す */
const SENDWEEK_KEY = "genba-photo-sendweek";
const sendWeekKey = (siteId) => `${SENDWEEK_KEY}:${siteId}`;
function photoWeek(p) {
  return p.sendWeek || weekMon(p.dateKey || todayKey());
}
function weekRangeText(mon) {
  return `${fmtDate(mon)}〜${fmtDate(addDays(mon, 5))}`;
}
// 「今週」「先週」「3週前」
function weekWord(mon, today = todayKey()) {
  const n = Math.round(daysBetween(mon, weekMon(today)) / 7);
  return n <= 0 ? "今週" : n === 1 ? "先週" : `${n}週前`;
}
// 送る週に選べる週（新しい順）：今週・報告がまだで休工でもない週・まだ報告していない写真がある週（今週より前）
function sendWeekOptions(site, reports, cands, today = todayKey()) {
  const isReported = weekReportedFn(reports, site.remoteWeeks);
  const thisMon = weekMon(today);
  const created = weekMon(toDateKey(new Date(site.createdAt || Date.now())));
  const startMon = created > WEEK_RULE_START ? created : WEEK_RULE_START;
  const set = new Set([thisMon]);
  for (let m = addDays(thisMon, -7), n = 0; m >= startMon && n < 12; m = addDays(m, -7), n++) {
    if (!isReported(m) && !pausedOn(site, addDays(m, 4))) set.add(m);
  }
  cands.forEach((p) => {
    if (photoWeek(p) < thisMon) set.add(photoWeek(p));
  });
  if (site.redoWeek) set.add(site.redoWeek);
  return [...set].sort().reverse();
}
// 今、送る週として選んでいる週（覚えた週が選べなくなっていたら、取り消した週の送り直し→今週）
function chosenWeek(site, reports, cands, today = todayKey()) {
  const opts = sendWeekOptions(site, reports, cands, today);
  const saved = getSetting(sendWeekKey(site.id));
  if (saved && opts.includes(saved)) return saved;
  if (site.redoWeek && opts.includes(site.redoWeek)) return site.redoWeek;
  // 選んでいない時は、報告の週の決まりどおり（月・火曜で先週が未報告なら先週。金曜以降は今週）
  const due = reportWeek(site, reports, today).mon;
  return opts.includes(due) ? due : weekMon(today);
}
function setChosenWeek(siteId, mon) {
  setSetting(sendWeekKey(siteId), mon || "");
}

function reportWeek(site, reports, today = todayKey(), forMon = "") {
  const isReported = weekReportedFn(reports, site.remoteWeeks);
  const thisMon = weekMon(today);
  const prevMon = addDays(thisMon, -7);
  const created = weekMon(toDateKey(new Date(site.createdAt || Date.now())));
  const startMon = created > WEEK_RULE_START ? created : WEEK_RULE_START;
  let mon = forMon || thisMon;
  if (!forMon && daysBetween(thisMon, today) <= 1 && prevMon >= startMon && !isReported(prevMon)) mon = prevMon;
  const w = { mon, sat: addDays(mon, 5), fri: addDays(mon, 4), due: addDays(mon, 7), late: addDays(mon, 8), isPrev: mon !== thisMon, word: weekWord(mon, today) };
  w.state = isReported(mon) ? "done" : pausedOn(site, w.fri <= today ? w.fri : today) ? "paused" : today < w.fri ? "before" : today <= w.due ? "open" : today <= w.late ? "late" : "over";
  const rec = (reports || []).find((r) => r.week === mon);
  w.doneKind = rec ? rec.kind || "" : "";
  w.doneMemo = rec ? rec.memo || "" : "";
  // 期限（火曜）を過ぎても報告していない週の数（現場を登録した週より前と、休工していた週は数えない）
  w.missed = 0;
  for (let m = addDays(mon, -7); m >= startMon && w.missed < 8 && !isReported(m); m = addDays(m, -7)) {
    if (!pausedOn(site, addDays(m, 4))) w.missed++;
  }
  return w;
}
function reportWeekHtml(w) {
  const title = `${w.word}の報告`;
  const sub = {
    done: w.doneKind === "skip" ? `報告なし${w.doneMemo ? "（" + esc(w.doneMemo) + "）" : ""}` : w.doneKind === "external" ? "アプリ外で報告済み" : "報告済み",
    before: `報告は ${fmtDate(w.fri)}〜${fmtDate(w.due)}`,
    open: `報告は ${fmtDate(w.due)}まで（遅くとも ${fmtDate(w.late)}）`,
    late: `今日 ${fmtDate(w.late)} が期限です`,
    over: "期限を過ぎています",
    paused: "休工中（報告はお休み）",
  }[w.state];
  const badge = { done: '<span class="badge badgeOk">済</span>', open: '<span class="badge badgeWarning">報告日</span>', late: '<span class="badge badgeDanger">期限</span>', over: '<span class="badge badgeDanger">遅れ</span>' }[w.state] || "";
  return (
    `<img class="periodArt" src="hero-frame.webp?v=1" alt=""><span class="periodIcon">${icon(ICONS.calendar, 20)}</span><span class="periodLabel">${title}</span>` +
    `<span class="periodValue">${fmtDate(w.mon)}〜${fmtDate(w.sat)}</span>${badge}` +
    `<span class="periodSub">${sub}${w.missed ? `<b class="em">　ほかに未報告の週が${w.missed}週あります</b>` : ""}</span>`
  );
}

function periodLabel(start) {
  const days = daysBetween(start, todayKey()) + 1;
  const weeks = Math.ceil(days / 7);
  return { text: `${fmtDate(start)}〜今日`, weeks };
}

/* ---------- 画像処理 ---------- */

function downscaleImage(file, maxDim, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round(height * (maxDim / width));
          width = maxDim;
        } else {
          width = Math.round(width * (maxDim / height));
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (blob) resolve(blob);
          else reject(new Error("toBlob failed"));
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

// JPEGのEXIFから撮影日時(DateTimeOriginal、なければDateTime)を読む。
// 縮小するとEXIFは消えるので、縮小前の元ファイルから読む必要がある
async function readExifDate(file) {
  try {
    const buf = await file.slice(0, 256 * 1024).arrayBuffer();
    const v = new DataView(buf);
    if (v.getUint16(0) !== 0xffd8) return null;
    let off = 2;
    while (off + 4 < v.byteLength) {
      const marker = v.getUint16(off);
      const size = v.getUint16(off + 2);
      if (marker === 0xffe1 && v.getUint32(off + 4) === 0x45786966) {
        return parseTiffDate(v, off + 10);
      }
      if ((marker & 0xff00) !== 0xff00) return null;
      off += 2 + size;
    }
  } catch (e) {
    /* 読めなければ撮影日不明として扱う */
  }
  return null;
}
function parseTiffDate(v, tiff) {
  const le = v.getUint16(tiff) === 0x4949;
  const u16 = (o) => v.getUint16(o, le);
  const u32 = (o) => v.getUint32(o, le);
  const readIfd = (ifdOff) => {
    const entries = {};
    const n = u16(tiff + ifdOff);
    for (let i = 0; i < n; i++) {
      const e = tiff + ifdOff + 2 + i * 12;
      entries[u16(e)] = { count: u32(e + 4), value: u32(e + 8) };
    }
    return entries;
  };
  const readAscii = (entry) => {
    let s = "";
    for (let i = 0; i < entry.count - 1; i++) s += String.fromCharCode(v.getUint8(tiff + entry.value + i));
    return s;
  };
  const ifd0 = readIfd(u32(tiff + 4));
  let str = null;
  if (ifd0[0x8769]) {
    const exif = readIfd(ifd0[0x8769].value);
    if (exif[0x9003]) str = readAscii(exif[0x9003]);
  }
  if (!str && ifd0[0x0132]) str = readAscii(ifd0[0x0132]);
  const m = str && str.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/);
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
}

async function makePhotoRecord(file, siteId, processId, takenAt, extra = {}) {
  const blob = await downscaleImage(file, 1600, 0.82);
  const thumb = await downscaleImage(blob, 360, 0.7);
  return {
    id: newId(),
    siteId,
    processId,
    takenAt: takenAt.toISOString(),
    dateKey: toDateKey(takenAt),
    blob,
    thumb,
    reportId: null,
    kind: "report",
    sendPick: (extra.kind || "report") !== "record", // 報告写真は入れた時から「送る」（送らない写真だけ外す）
    ...extra,
  };
}

/* ---------- 画面の共通部品 ---------- */

const $ = (id) => document.getElementById(id);
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// 画面ごとに作ったサムネイルURLを、次に描き直すときにまとめて解放する
const urlBuckets = {};
const STORED_MARK = { stored: true }; // 片付け済みの写真の thumb に入れる目印
const STORED_IMG =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"><rect width="120" height="90" fill="#f1eee6"/><text x="60" y="44" font-size="12" text-anchor="middle" fill="#6b736c" font-family="sans-serif">バックアップ</text><text x="60" y="60" font-size="12" text-anchor="middle" fill="#6b736c" font-family="sans-serif">済み</text></svg>');
// 画像が無い写真：片付け済みなら「バックアップ済み」、それ以外（読めなくなった等）は「画像なし」
const NO_IMG =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"><rect width="120" height="90" fill="#f1eee6"/><text x="60" y="50" font-size="12" text-anchor="middle" fill="#6b736c" font-family="sans-serif">画像なし</text></svg>');
function blobUrl(bucket, blob) {
  if (blob === STORED_MARK) return STORED_IMG;
  if (!blob) return NO_IMG;
  const url = URL.createObjectURL(blob);
  (urlBuckets[bucket] = urlBuckets[bucket] || []).push(url);
  return url;
}
// 描き直しの最初に呼ぶので、すぐ捨てると新しい画面ができるまでの間、表示中の写真が「？」になる。
// 新しい画面に入れ替わった後（数秒後）に捨てる
function releaseUrls(bucket) {
  const old = urlBuckets[bucket] || [];
  urlBuckets[bucket] = [];
  if (old.length) setTimeout(() => old.forEach((u) => URL.revokeObjectURL(u)), 5000);
}

const VIEW_TABS = {
  dashView: "home",
  manualView: "manual",
  groupView: "manual",
  albumView: "photos",
  requiredView: "photos",
  shotView: "report",
  reportView: "report",
  reportPastView: "report",
  siteManageView: "",
  settingsView: "",
  announceView: "",
  searchView: "",
  helpView: "",
  tebikiListView: "manual",
  tebikiView: "manual",
};
let currentView = "dashView";
let viewBeforeSettings = "dashView";
function showView(id) {
  setTimeout(maybeApplyUpdate, 500);
  setTimeout(fitNames, 80); // 画面が見えてから長い現場名の大きさを合わせる（見えていない間は測れないため）
  currentView = id;
  Object.keys(VIEW_TABS).forEach((v) => ($(v).hidden = v !== id));
  $("tabBar").hidden = id === "shotView" || id === "tebikiView";
  const tab = VIEW_TABS[id];
  document.querySelectorAll(".tabBtn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  window.scrollTo(0, 0);
  if (typeof tourOnView === "function") tourOnView(id);
}

let toastTimer = null;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2400);
}

// 取り消しボタン付きのお知らせ（押し間違いをすぐ戻せるように）
function toastAction(msg, label, fn) {
  const t = $("toast");
  t.innerHTML = `<span>${esc(msg)}</span><button type="button" class="toastBtn">${esc(label)}</button>`;
  t.hidden = false;
  t.querySelector(".toastBtn").addEventListener("click", () => {
    t.hidden = true;
    fn();
  });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 6000);
}

function setProcessing(on, text = "写真を保存中...") {
  $("processingText").textContent = text;
  $("processing").hidden = !on;
}

// 汎用ボトムシート。buildBody(bodyEl, close) で中身を組み立てる
// onDismiss：シートの外を押して閉じた時に呼ぶ（入力を待っている処理を「キャンセル」で終わらせるため）
let sheetDismiss = null;
function openSheet(title, buildBody, onDismiss) {
  $("sheetTitle").textContent = title;
  const body = $("sheetBody");
  body.innerHTML = "";
  $("sheet").hidden = false;
  sheetDismiss = onDismiss || null;
  const close = () => {
    sheetDismiss = null;
    $("sheet").hidden = true;
  };
  buildBody(body, close);
}
function sheetButton(label, cls, onClick) {
  const b = document.createElement("button");
  b.className = `btn ${cls}`;
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}
function askText(title, initial, okLabel) {
  return new Promise((resolve) => {
    openSheet(title, (body, close) => {
      const input = document.createElement("input");
      input.className = "sheetInput";
      input.value = initial || "";
      input.placeholder = "例：山田様邸 新築";
      body.appendChild(input);
      const submit = () => {
        const v = input.value.trim();
        if (!v) {
          input.focus();
          return;
        }
        close();
        resolve(v);
      };
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.isComposing) submit();
      });
      body.appendChild(sheetButton(okLabel, "btnPrimary", submit));
      body.appendChild(sheetButton("キャンセル", "btnSecondary", () => (close(), resolve(null))));
      setTimeout(() => input.focus(), 50);
    }, () => resolve(null));
  });
}

// actions: [{label, cls, onClick}]。onClick が false を返したら閉じない（確認でキャンセルした時など）
// ボタンの処理はタップの中で同期的に呼ぶ（撮り直しでカメラを開けるように）
function openPhotoViewer(blob, actions = []) {
  // 片付け済みの写真は「バックアップ済み」の絵を出し、撮り直し・削除などのボタンは使えるようにする
  const url = blob ? URL.createObjectURL(blob) : STORED_IMG;
  if (!blob) toast("この写真は片付け済みです（バックアップから戻すと見られます）");
  const box = $("lightbox");
  const close = () => {
    box.hidden = true;
    $("lightboxImg").removeAttribute("src");
    if (blob) URL.revokeObjectURL(url);
  };
  $("lightboxImg").src = url;
  const bar = $("lightboxActions");
  bar.innerHTML = "";
  actions.concat([{ label: "閉じる", cls: "btnGhost", onClick: () => {} }]).forEach((a) => {
    const b = document.createElement("button");
    b.className = `btn ${a.cls || "btnGhost"}`;
    b.textContent = a.label;
    b.addEventListener("click", async (e) => {
      e.stopPropagation();
      const r = a.onClick();
      if (r && typeof r.then === "function") {
        if ((await r) === false) return;
      } else if (r === false) return;
      close();
    });
    bar.appendChild(b);
  });
  box.hidden = false;
  box.onclick = (e) => {
    if (e.target === box || e.target.id === "lightboxImg") close();
  };
}

function openLightbox(blob) {
  openPhotoViewer(blob, []);
}

/* ---------- 今の現場（アプリ全体で1つ） ---------- */
// どの画面でも同じ現場を見て・撮る。選んだ現場は覚えておき、次に開いた時もその現場から始まる

const CURRENT_SITE_KEY = "genba-photo-manual-site"; // 旧「チェックする現場」の保存先をそのまま引き継ぐ
let currentSiteId = null;
let activeSitesCache = []; // 撮影ボタンを同期処理で押せるよう、現場の一覧は先に読んでおく

async function refreshSites() {
  activeSitesCache = (await getSites()).filter((s) => !s.archived);
  const saved = getSetting(CURRENT_SITE_KEY);
  if (!activeSitesCache.some((s) => s.id === currentSiteId)) {
    // 今の現場が完了・削除されたら別の現場に切り替わる。その現場のチェック記録を読み直さないと、前の現場に書き込んでしまう
    currentSiteId = activeSitesCache.some((s) => s.id === saved) ? saved : activeSitesCache[0] ? activeSitesCache[0].id : null;
    setSetting(CURRENT_SITE_KEY, currentSiteId || "");
    if (typeof loadSiteChecks === "function") await loadSiteChecks();
  }
  renderSiteBars();
  return activeSitesCache.find((s) => s.id === currentSiteId) || null;
}

function currentSite() {
  return activeSitesCache.find((s) => s.id === currentSiteId) || null;
}

async function setCurrentSite(id) {
  const changed = id !== currentSiteId;
  currentSiteId = id;
  setSetting(CURRENT_SITE_KEY, id || "");
  if (changed) {
    // 前の現場で開いていたメモ・電話のやりとりの書きかけは、次の現場に持ち越さない（別の現場に保存されないように）
    memoOpenFor = null;
    contactDraft = null;
    memoType = null;
    mailOnce = false;
  }
  await refreshSites();
  if (typeof loadSiteChecks === "function") await loadSiteChecks();
  rerenderCurrentView(changed);
}

// 長い現場名：2行に収まらない時だけ文字を少し小さくする
function fitNames() {
  setTimeout(() =>
    document.querySelectorAll(".dsName, .siteBar b, .manageCard .siteName").forEach((el) => {
      if (!el.offsetParent) return; // 見えていない画面は測れないので、見えた時にもう一度
      el.classList.remove("fitShrink");
      if (el.scrollHeight > el.clientHeight + 2) el.classList.add("fitShrink");
    }),
    0
  );
}

function renderSiteBars() {
  const site = currentSite();
  document.querySelectorAll(".curSiteBar").forEach((bar) => {
    bar.classList.toggle("noSite", !site);
    bar.innerHTML =
      `${icon(ICONS.building, 18)}<span>今の現場</span><b>${site ? esc(site.name) : "現場が未登録"}</b>` +
      `<span class="siteSwitch">切替${icon(ICONS.chevron, 14)}</span>`;
  });
  fitNames();
}

function openSiteSwitcher() {
  openSheet("今の現場を切り替える", (body, close) => {
    activeSitesCache.forEach((site) => {
      const b = document.createElement("button");
      b.className = "pickItem" + (site.id === currentSiteId ? " picked" : "");
      b.innerHTML = `<span>${esc(site.name)}</span>${site.id === currentSiteId ? icon(ICONS.check, 20) : ""}`;
      b.addEventListener("click", () => {
        close();
        setCurrentSite(site.id);
      });
      body.appendChild(b);
    });
    if (!activeSitesCache.length) {
      const hint = document.createElement("div");
      hint.className = "hint";
      hint.textContent = "まだ現場が登録されていません。";
      body.appendChild(hint);
    }
    body.appendChild(
      sheetButton("＋ 現場を追加", "btnPrimary", () => {
        close();
        addSite();
      })
    );
    body.appendChild(
      sheetButton("現場の管理（情報の変更・休工・完工・削除）", "btnSecondary", () => {
        close();
        openSiteManage();
      })
    );
  });
}

async function addSite() {
  const res = await editSiteSheet(null);
  if (!res) return;
  const { coverFile, ...info } = res;
  const site = { id: newId(), ...info, createdAt: new Date().toISOString(), archived: false, processes: [], lastReportEnd: null };
  await dbPut("sites", site);
  await saveCover(site.id, coverFile);
  toast(`「${info.name}」を登録しました`);
  await setCurrentSite(site.id);
}

/* ---------- 同じ現場の人同士で、現場の登録を共有する ----------
   他の人が登録した現場の「担当者」に自分の苗字が入っていたら、ホームの「やること」に出す。
   「追加する」で、現場名・工事番号・担当者・建物の種類・記録を始めた段階を写して自分の現場にする（工事番号が同じなので、チェックの「確認済み」もつながる）。
   担当者に入っていない現場は、同じ班でも出さない（班の現場を全部見るのは上司の見守りだけ） */
const SHARED_OFFERS_KEY = "genba-photo-shared-offers";
const SHARED_DISMISS_KEY = "genba-photo-shared-dismissed";
function lsList(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch (e) {
    return [];
  }
}
async function fetchSharedOffers() {
  const j = await gasCall({ action: "sharedSites" });
  const now = JSON.stringify(j.sites || []);
  const changed = (localStorage.getItem(SHARED_OFFERS_KEY) || "[]") !== now;
  try {
    localStorage.setItem(SHARED_OFFERS_KEY, now);
  } catch (e) {
    /* ignore */
  }
  return changed;
}
// まだ自分の現場に無く、「いらない」も押していないもの（同じ工事番号を何人かが登録していたら1つだけ）
async function pendingSharedOffers() {
  const mine = new Set((await getSites()).map((x) => normKoujiNo(x.koujiNo)).filter(Boolean));
  const dismissed = new Set(lsList(SHARED_DISMISS_KEY));
  const seen = new Set();
  return lsList(SHARED_OFFERS_KEY).filter((o) => {
    const k = normKoujiNo(o.kouji_no);
    if (!k || mine.has(k) || dismissed.has(o.key) || dismissed.has("k:" + k) || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
function dismissSharedOffer(koujiNo) {
  const k = normKoujiNo(koujiNo);
  if (!k) return;
  const d = new Set(lsList(SHARED_DISMISS_KEY));
  d.add("k:" + k);
  try {
    localStorage.setItem(SHARED_DISMISS_KEY, JSON.stringify([...d]));
  } catch (e) {
    /* ignore */
  }
}
function sharedOfferFor(koujiNo) {
  const k = normKoujiNo(koujiNo);
  return k ? lsList(SHARED_OFFERS_KEY).find((o) => normKoujiNo(o.kouji_no) === k) || null : null;
}
function openSharedOffer(o) {
  openSheet("担当している現場を追加", (body, close) => {
    const info = document.createElement("div");
    info.className = "mutedText";
    info.innerHTML =
      `<b>${esc(o.owner)}さん</b>が登録した現場に、あなたが担当者として入っています。<br>` +
      `現場名：<b>${esc(o.name)}</b><br>工事番号：${esc(o.kouji_no)}<br>担当者：${esc((o.members || []).join("・"))}<br>` +
      `記録を始めた段階：${esc((GROUPS[o.start_group || 0] || GROUPS[0]).name)}<br><br>` +
      `追加すると、同じ現場として ${esc(o.owner)}さんのチェックが「確認済み」で見えます（写真は共有しません）。`;
    body.appendChild(info);
    body.appendChild(
      sheetButton("自分の現場に追加する", "btnPrimary btnLarge", async () => {
        close();
        const site = { id: newId(), name: o.name, koujiNo: normKoujiNo(o.kouji_no), members: o.members || [], kind: o.kind || "", startGroup: o.start_group || 0, createdAt: new Date().toISOString(), archived: false, processes: [], lastReportEnd: null };
        await dbPut("sites", site);
        addMemberHistory(site.members);
        toast(`「${site.name}」を追加しました`);
        await setCurrentSite(site.id);
        if (gasOn()) syncStates(); // 同じ現場の人のチェックをすぐ読む
      })
    );
    body.appendChild(
      sheetButton("いらない（自分では記録しない）", "btnSecondary", () => {
        close();
        dismissSharedOffer(o.kouji_no);
        if (currentView === "dashView") renderDash();
      })
    );
    body.appendChild(sheetButton("あとで", "btnGhost", close));
  });
}

/* ---------- 現場の情報（現場名・工事番号・担当者） ---------- */
// 工事番号は経理で使っている番号。同じ現場を二人で担当した時に、上司の画面（見守り）でまとめる鍵になる。
// 担当者は社員番号が無いので苗字で持つ。表記ゆれを防ぐため、一度入れた苗字は候補として出す
const MEMBER_HISTORY_KEY = "genba-photo-member-history";
function memberHistory() {
  try {
    return JSON.parse(localStorage.getItem(MEMBER_HISTORY_KEY) || "[]");
  } catch (e) {
    return [];
  }
}
function addMemberHistory(names) {
  const list = [...new Set([...names, ...memberHistory()])].slice(0, 30);
  try {
    localStorage.setItem(MEMBER_HISTORY_KEY, JSON.stringify(list));
  } catch (e) {}
}
function mySurname() {
  return (getSetting(USER_NAME_KEY) || "").trim().split(/[\s　]+/)[0] || "";
}
// 工事番号：全角→半角、空白を除き、英字は大文字にそろえる（s26492 と S26492 を同じ番号にする。S は新築の印）
function normKoujiNo(s) {
  return String(s || "").normalize("NFKC").replace(/\s/g, "").toUpperCase();
}

/* ---------- 現場の顔（完成イメージ・建物の種類） ---------- */
// 完成イメージはお客様の設計データなので、この端末の中（meta: "cover:<現場ID>"）だけに置き、報告では送らない。
// 画像が無い現場は、建物の種類に合わせた絵を出す（種類は現場名から自動で選び、登録シートで変えられる）
const SITE_KINDS = [
  { id: "house", label: "新築住宅", art: "art/kind-house.webp?v=1" },
  { id: "reform", label: "リフォーム", art: "art/kind-reform.webp?v=1" },
  { id: "shop", label: "店舗・事務所", art: "art/kind-shop.webp?v=1" },
];
function guessSiteKind(name) {
  const s = String(name || "");
  if (/リフォーム|改修|改装|修繕|増築|リノベ/.test(s)) return "reform";
  if (/店|事務所|オフィス|ビル|医院|クリニック|工場|倉庫|施設|ホテル|カフェ/.test(s)) return "shop";
  return "house";
}
function siteKindOf(site) {
  return SITE_KINDS.find((k) => k.id === (site.kind || guessSiteKind(site.name))) || SITE_KINDS[0];
}
async function getCover(siteId) {
  return dbGet("meta", "cover:" + siteId);
}
async function saveCover(siteId, file) {
  if (file === undefined) return; // 変更なし
  if (file === null) return dbDeleteMany("meta", ["cover:" + siteId]);
  const blob = await downscaleImage(file, 1600, 0.82);
  const thumb = await downscaleImage(file, 480, 0.75);
  await dbPut("meta", { key: "cover:" + siteId, blob, thumb, updatedAt: new Date().toISOString() });
}

/* ---------- 上司（見守り）への知らせ ----------
   休工・再開・完工・進行中に戻す・アプリ外や報告なしの週を、報告と同じ Box に小さな JSON（genba-site-status）で送る。
   次の報告を待たずに上司の画面に反映されるので、「報告の遅れ」に見えなくなる */
function statusFile(site, extra) {
  const at = new Date().toISOString();
  const data = {
    kind: "genba-site-status",
    schema: 2,
    at,
    app_version: APP_VERSION,
    sender: getSetting(USER_NAME_KEY),
    sender_id: deviceId(),
    site: site.name,
    site_id: site.id,
    kouji_no: site.koujiNo || "",
    members: site.members || [],
    ...extra,
  };
  const label = { completed: "完工", active: "再開", paused: "休工", resumed: "工事再開", week: extra.week_kind === "skip" ? "報告なし" : "アプリ外報告" }[extra.status] || "お知らせ";
  const name = safeFileName(`${label}_${getSetting(USER_NAME_KEY) || "名前なし"}_${site.name}_${todayKey()}_${at.slice(11, 19).replace(/:/g, "")}.json`);
  return new File([JSON.stringify(data, null, 2)], name, { type: "application/json" });
}

/* ---------- Box へ送る ----------
   iPhone：共有画面でメールを選んで Box のアップロード用アドレスへ（宛先はコピーしておく）。
   PC（Edge / Chrome）：共有画面が出ないので、Box Drive の「社内報告」フォルダに直接保存する（Box Drive の同期で上司に届く）。
   保存先のフォルダは初回に選び、IndexedDB に覚えておく */
const PC_SAVE = "showDirectoryPicker" in window; // PC の Edge / Chrome。iPhone の Safari には無い
const REPORT_DIR_KEY = "reportDir";
async function reportDirHandle(pick) {
  let h = pick ? null : ((await dbGet("meta", REPORT_DIR_KEY)) || {}).handle || null;
  if (h) {
    const opt = { mode: "readwrite" };
    if ((await h.queryPermission(opt)) === "granted" || (await h.requestPermission(opt)) === "granted") return h;
  }
  h = await window.showDirectoryPicker({ id: "genba-report", mode: "readwrite" });
  if (h.name !== "社内報告" && !confirm(`選んだフォルダは「${h.name}」です。\n上司に届けるには、Box Drive の「7.現場ナビ ＞ 報告 ＞ 社内報告」を選んでください。\n\nこのフォルダに保存しますか？`)) return null;
  await dbPut("meta", { key: REPORT_DIR_KEY, handle: h });
  return h;
}
/* ---------- メールを使わずに Box へ届ける（合言葉のある iPhone）----------
   1枚ずつ GAS に送り、そろったら GAS が Box「社内報告」のアップロード用アドレスへメールで届ける（送り先は GAS 側で固定）。
   途中で切れても、同じファイルの並びなら続きから送る（どこまで送ったかは GAS が覚えている） */
const GAS_UPLOAD_KEY = "genba-photo-gas-upload";
let mailOnce = false; // GAS で送れなかった時、次の1回だけ今まで通りメールで送る
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
function isNetworkError(e) {
  return e && (e.name === "AbortError" || e instanceof TypeError); // 返事が来なかった・つながらなかった
}
async function gasRetry(body, timeoutMs) {
  for (let t = 0; ; t++) {
    try {
      return await gasCall(body, timeoutMs);
    } catch (e) {
      if (t >= 2 || !isNetworkError(e)) throw e;
      await new Promise((ok) => setTimeout(ok, 2000 * (t + 1))); // 電波が戻るのを少し待つ
    }
  }
}
async function deliverViaGas(files, title) {
  // 送り途中の控えは送るものごと（週の報告の途中で知らせを送っても、報告の続きが消えないように）
  const key = `${GAS_UPLOAD_KEY}:${title}`;
  const sig = files.map((f) => `${f.name}:${f.size}`).join("|");
  let st = null;
  try {
    st = JSON.parse(localStorage.getItem(key) || "null");
  } catch (e) {
    /* ignore */
  }
  if (!st || st.sig !== sig) st = { sig, uid: "" };
  let failed = false; // 1枚でも送れなかったら、残りは送らずに止める（処理中の表示を出しっぱなしにしない）
  const show = (text) => !failed && setProcessing(true, text);
  show("Boxへ送る準備をしています...");
  try {
    const b = await gasRetry({ action: "boxBegin", uid: st.uid, title, names: files.map((f) => f.name), sizes: files.map((f) => f.size) }, 60000);
    st.uid = b.uid;
    try {
      localStorage.setItem(key, JSON.stringify(st));
    } catch (e) {
      /* ignore */
    }
    // 報告の JSON は中身（メモなど）が同じ大きさのまま変わることがあるので、毎回送り直す
    const have = new Set((b.have || []).filter((i) => files[i] && !/\.json$/i.test(files[i].name)));
    const put = async (i) => {
      await gasRetry({ action: "boxPut", uid: st.uid, i, data: await blobToBase64(files[i]) }, 90000);
    };
    // 3枚ずつ並べて送る（1枚ごとに数秒かかるため）
    const todo = files.map((f, i) => i).filter((i) => !have.has(i));
    let done = files.length - todo.length;
    const worker = async () => {
      while (todo.length && !failed) {
        const i = todo.shift();
        try {
          await put(i);
        } catch (e) {
          failed = true;
          todo.length = 0;
          throw e;
        }
        done++;
        show(`Boxへ送っています... ${done} / ${files.length}`);
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    // 届ける。送り終えたかは GAS が覚えているので、返事が来なかった時は少し待って確かめ直す（二重には送られない）
    for (let round = 0; round < 6; round++) {
      show("Box に届けています...");
      let r;
      try {
        r = await gasCall({ action: "boxSend", uid: st.uid }, 300000);
      } catch (e) {
        if (!isNetworkError(e) || round >= 5) throw e;
        await new Promise((ok) => setTimeout(ok, 5000));
        continue;
      }
      if (r.busy) {
        await new Promise((ok) => setTimeout(ok, 10000)); // 前の呼び出しがまだ送っている
        continue;
      }
      if (r.missing) {
        for (const i of r.missing) {
          show(`届いていなかった写真を送り直しています... ${i + 1} / ${files.length}`);
          await put(i);
        }
        continue;
      }
      try {
        localStorage.removeItem(key);
      } catch (e) {
        /* ignore */
      }
      return { how: "gas", mails: r.mails };
    }
    throw new Error("Box に届けられませんでした");
  } finally {
    failed = true;
    setProcessing(false);
  }
}
// 戻り値：{ how: "shared" } ／ { how: "saved", dir: フォルダ名 } ／ { how: "gas" } ／ null（キャンセル・失敗）
async function deliverToBox(files, title, email) {
  if (!PC_SAVE && gasOn() && !mailOnce) {
    try {
      return await deliverViaGas(files, title);
    } catch (e) {
      console.error(e);
      mailOnce = true;
      alert(
        (e.message === "unauthorized" ? "合言葉が違うか、止められています。" : isNetworkError(e) ? "電波が弱くて送れませんでした（送れた分は覚えています）。" : `送れませんでした（${e.message}）。`) +
          "\n\nもう一度「送信する」を押すと、今まで通りメールで送る画面が開きます。電波の良い所に移ってから押すと、続きから送れる場合もあります。"
      );
      return null;
    }
  }
  mailOnce = false;
  return deliverByMailOrFolder(files, title, email);
}
async function deliverByMailOrFolder(files, title, email) {
  if (PC_SAVE) {
    try {
      const dir = await reportDirHandle(false);
      if (!dir) return null;
      for (const f of files) {
        const fh = await dir.getFileHandle(f.name, { create: true });
        const w = await fh.createWritable();
        await w.write(f);
        await w.close();
      }
      return { how: "saved", dir: dir.name };
    } catch (e) {
      if (e && e.name === "AbortError") return null; // フォルダ選びをやめた
      console.error(e);
      alert("フォルダに保存できませんでした。もう一度押すか、「保存先のフォルダを選び直す」から選び直してください。");
      return null;
    }
  }
  if (email && navigator.clipboard) navigator.clipboard.writeText(email).catch(() => {});
  if (!(navigator.canShare && navigator.canShare({ files }))) {
    alert("この端末では共有機能が使えないため送れません。iPhoneのホーム画面から開いてください。");
    return null;
  }
  try {
    await navigator.share({ files, title }); // タップの中ですぐ呼ぶ（iPhone）
  } catch (e) {
    return null; // キャンセル
  }
  return { how: "shared" };
}
// 送れたかの確認（PC はもう保存できているので、保存先を見せて確かめるだけ）
function confirmDelivered(res, after) {
  if (res.how === "gas") return true; // アプリから直接届けたので、確かめるまでもない
  return res.how === "saved"
    ? confirm(`「${res.dir}」フォルダに保存しました（Box Drive が同期すると上司に届きます）。\n${after}`)
    : confirm(`メールを送れましたか？\n${after}`);
}
function boxSendNote() {
  return PC_SAVE
    ? "PC では、Box Drive の「社内報告」フォルダに直接保存します（初回だけフォルダを選びます）。"
    : gasOn()
    ? "アプリから直接 Box の「社内報告」に送ります（メールは使いません）。"
    : "共有画面でメールを選び、宛先に貼り付けて送ってください（宛先をコピーします）。";
}
function pickDirButton() {
  return sheetButton("保存先のフォルダを選び直す", "btnSecondary", async () => {
    try {
      const h = await reportDirHandle(true);
      if (h) toast(`保存先を「${h.name}」にしました`);
    } catch (e) {
      /* やめた */
    }
  });
}

// 知らせを送るシート。共有画面はボタンを押した直後に開く（iPhone）。送れたかを確かめてから onSent を呼ぶ
function notifyStatus(site, extra, title, onSent) {
  const email = getBoxEmail();
  const file = statusFile(site, extra);
  openSheet(title, (body, close) => {
    const note = document.createElement("div");
    note.className = "mutedText";
    note.textContent = "上司の画面（見守り）にすぐ反映されるよう、小さな知らせをBoxへ送ります。" + boxSendNote();
    body.appendChild(note);
    body.appendChild(
      sheetButton(PC_SAVE ? "上司に知らせる（社内報告フォルダに保存）" : "上司に知らせる（Boxへ送る）", "btnPrimary btnLarge", async () => {
        if (!email && !PC_SAVE) {
          alert("設定で、Boxのアップロード用メールアドレスを登録してください。");
          return;
        }
        const res = await deliverToBox([file], file.name, email);
        if (!res) return;
        if (!confirmDelivered(res, "OK で、知らせたことにします。")) return;
        close();
        toast("上司に知らせました");
        if (onSent) onSent();
      })
    );
    if (PC_SAVE) body.appendChild(pickDirButton());
    body.appendChild(sheetButton("あとで（知らせない）", "btnSecondary", close));
  });
}

/* ---------- 写真の片付け（現場単位） ----------
   その現場の写真・チェック・報告の記録をバックアップ（JSON）に書き出してから、アプリの中の写真データ（画像）だけ消す。
   どのチェックの写真を撮ったか・チェック・メモの記録は残る（写真は「バックアップ済み」の絵になる）。
   バックアップから戻すと、画像が元に戻る */
async function cleanupSitePhotos(site, stored) {
  const mb = (stored.reduce((t, p) => t + p.blob.size + (p.thumb ? p.thumb.size : 0), 0) / 1048576).toFixed(1);
  const ok = confirm(
    `「${site.name}」の写真 ${stored.length}枚（約${mb}MB）を片付けます。\n\n` +
      "・写真のデータは、すべてバックアップ（JSONファイル）に書き出してから、このiPhoneの中から消えます\n" +
      "・チェック・メモ・報告の記録と、どのチェックの写真を撮ったかは残ります\n" +
      "・写真を見るには、バックアップから戻す必要があります。バックアップを保存しないと写真は戻せません\n" +
      (site.archived ? "" : "\n※この現場はまだ完工していません。\n") +
      "\nバックアップを作りますか？"
  );
  if (!ok) return;
  setProcessing(true, "バックアップを作成中...");
  // 1つのファイルが大きすぎると、iPhone で戻す時に読み込めなくなるので、約60MBごとに分ける
  const LIMIT = 60 * 1048576;
  const groups = [];
  let cur = [];
  let size = 0;
  stored.forEach((p) => {
    const s = (p.blob.size + (p.thumb ? p.thumb.size : 0)) * 1.37;
    if (cur.length && size + s > LIMIT) {
      groups.push(cur);
      cur = [];
      size = 0;
    }
    cur.push(p.id);
    size += s;
  });
  if (cur.length) groups.push(cur);
  const files = [];
  let skippedPhotos = 0;
  try {
    for (let i = 0; i < groups.length; i++) {
      const r = await buildBackupFile({ sites: true, checks: true, photos: true }, site, new Set(groups[i]), groups.length > 1 ? `${i + 1}of${groups.length}` : "");
      files.push(r.file);
      skippedPhotos += r.skippedPhotos;
    }
  } catch (e) {
    console.error(e);
    alert("バックアップを作成できませんでした。片付けは行っていません。");
    return;
  } finally {
    setProcessing(false);
  }
  const file = files[0];
  const sizeMb = (files.reduce((t, f) => t + f.size, 0) / 1048576).toFixed(1);
  openSheet("写真を片付ける", (body, close) => {
    const info = document.createElement("div");
    info.className = "summaryBox";
    info.innerHTML = `ファイル：${files.length > 1 ? `${files.length}個に分けました（${esc(file.name)} ほか）` : esc(file.name)}<br>大きさ：約${sizeMb}MB（写真 ${stored.length - skippedPhotos}枚）`;
    body.appendChild(info);
    const how = document.createElement("div");
    how.className = "warnText";
    how.textContent = "共有画面で「ファイルに保存」を選び、Boxアプリのフォルダ（または iPhone の中）に保存してください。保存できたら、写真のデータを消します。";
    body.appendChild(how);
    if (skippedPhotos) {
      const w = document.createElement("div");
      w.className = "warnText";
      w.textContent = `読み込めない写真が${skippedPhotos}枚あり、バックアップに入りませんでした（その写真も消えます）。`;
      body.appendChild(w);
    }
    body.appendChild(
      sheetButton("バックアップを保存する", "btnPrimary btnLarge", async () => {
        if (!(navigator.canShare && navigator.canShare({ files }))) {
          alert("この端末では共有機能が使えないため保存できません。片付けは行っていません。");
          return;
        }
        try {
          await navigator.share({ files, title: file.name }); // タップの中ですぐ呼ぶ（iPhone）
        } catch (e) {
          return; // キャンセル：何も消さない
        }
        if (!confirm(`バックアップを保存できましたか？\n\nOK を押すと、「${site.name}」の写真データ ${stored.length}枚をこのiPhoneから消します。\n写真を見るには、今保存したバックアップから戻す必要があります。`)) {
          toast("写真は消していません");
          return;
        }
        close();
        const now = new Date().toISOString();
        const metas = stored.map(({ blob, thumb, ...m }) => ({ ...m, imageRemoved: true, removedAt: now, backupName: files.map((f) => f.name).join(" / ") }));
        await dbPutMany("photos", metas); // 画像を持たない情報だけ書く
        const db = await dbPromise;
        await new Promise((res, rej) => {
          const tx = db.transaction("images", "readwrite");
          stored.forEach((p) => tx.objectStore("images").delete(p.id));
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        });
        await loadSiteChecks();
        toast(`写真を片付けました（約${mb}MB 空きました）`);
        if (currentView === "siteManageView") renderSiteManage();
      })
    );
    body.appendChild(sheetButton("キャンセル", "btnSecondary", close));
  });
}

/* ---------- 完工 ----------
   完工にすると、ホーム・やること・今の現場の切り替えから外れる（写真・記録は残る）。
   上司の見守りに完工を知らせる時は、小さな「完工の知らせ」(genba-site-status) を報告と同じ Box に送る */
function openCompleteSheet(site, photos) {
  const left = unreported(photos || []).filter((p) => !isRecordPhoto(p)).length;
  const email = getBoxEmail();
  const at = new Date().toISOString();
  const status = {
    kind: "genba-site-status",
    schema: 1,
    status: "completed",
    at,
    app_version: APP_VERSION,
    sender: getSetting(USER_NAME_KEY),
    sender_id: deviceId(),
    site: site.name,
    site_id: site.id,
    kouji_no: site.koujiNo || "",
    members: site.members || [],
  };
  const name = safeFileName(`完工_${getSetting(USER_NAME_KEY) || "名前なし"}_${site.name}_${todayKey()}.json`);
  const file = new File([JSON.stringify(status, null, 2)], name, { type: "application/json" });
  const finish = async () => {
    site.archived = true;
    site.completedAt = todayKey();
    const open = (site.pauses || []).find((p) => !p.to);
    if (open) open.to = todayKey();
    await dbPut("sites", site);
    if (gasOn()) buildSiteState(site).then((st) => gasCall({ action: "putStates", states: [st] })).catch(() => {});
    toast(`「${site.name}」を完工にしました`);
    await refreshSites();
    if (currentView === "siteManageView") renderSiteManage();
    else rerenderCurrentView();
  };
  openSheet("完工にする", (body, close) => {
    const note = document.createElement("div");
    note.className = "mutedText";
    note.textContent = `「${site.name}」を完工にします。ホームと「今の現場」の切り替えから外れます（写真・チェックの記録は残り、現場の管理から「進行中に戻す」で戻せます）。`;
    body.appendChild(note);
    if (left) {
      const w = document.createElement("div");
      w.className = "warnText";
      w.textContent = `まだ報告していない報告写真が${left}枚あります。必要なら、先に報告タブから送ってください。`;
      body.appendChild(w);
    }
    body.appendChild(
      sheetButton("上司に知らせて完工にする", "btnPrimary btnLarge", async () => {
        if (!email && !PC_SAVE) {
          alert("設定で、Boxのアップロード用メールアドレスを登録してください。");
          return;
        }
        const res = await deliverToBox([file], name, email);
        if (!res) return;
        if (!confirmDelivered(res, "OK で、完工にします。")) return;
        close();
        await finish();
      })
    );
    if (PC_SAVE) body.appendChild(pickDirButton());
    body.appendChild(sheetButton("キャンセル", "btnSecondary", close));
  });
}

async function editSiteInfo(site) {
  const res = await editSiteSheet(site);
  if (!res) return;
  const { coverFile, ...info } = res;
  const oldKey = stateKeyOf(site);
  Object.assign(site, info);
  const movedAt = new Date().toISOString();
  // 番号を変えた時刻。これより前に作った同期の中身が後から GAS に届いても、古い番号の記録を生き返らせない（チェックの直後に番号を入れると送信が前後する）
  if (oldKey !== stateKeyOf(site)) site.keyAt = movedAt;
  await dbPut("sites", site);
  await saveCover(site.id, coverFile);
  if (oldKey !== stateKeyOf(site) && oldKey.startsWith("k:")) dismissSharedOffer(oldKey.slice(2)); // 前の番号の現場を、共有の候補にまた出さない
  if (gasOn() && oldKey !== stateKeyOf(site)) {
    gasCall({ action: "putStates", states: [{ key: oldKey, kouji_no: oldKey.startsWith("k:") ? oldKey.slice(2) : "", site_id: site.id, site: site.name, updated_at: movedAt, state: JSON.stringify({ v: 1, deleted: true, moved: stateKeyOf(site), movedAt, site: { id: site.id, name: site.name }, items: {} }) }] }).catch(() => {});
    scheduleStatePush(); // 新しい番号で送り直す
  }
  await refreshSites();
  toast("現場の情報を変更しました");
  rerenderCurrentView();
}

function editSiteSheet(site) {
  let coverUrl = ""; // 画像の見本の URL（閉じる時に捨てる）
  return new Promise((resolve) => {
    openSheet(site ? "現場の情報を変更" : "現場を登録", (body, close) => {
      const me = mySurname();
      let members = site && site.members ? [...site.members] : me ? [me] : []; // まだ担当者を入れていない現場は、自分を選んだ状態から
      const field = (label, value, placeholder, mode, tag = "必須") => {
        const l = document.createElement("label");
        l.className = "fieldLabel strong";
        l.innerHTML = `${esc(label)}<span class="req${tag === "必須" ? "" : " soft"}">${tag}</span>`;
        const i = document.createElement("input");
        i.className = "sheetInput";
        i.value = value || "";
        i.placeholder = placeholder;
        if (mode) i.inputMode = mode;
        body.appendChild(l);
        body.appendChild(i);
        return i;
      };
      const nameIn = field("現場名", site && site.name, "例：山田様邸 新築");
      // 現場の画像（完成予想CG・パースなど。任意）
      let coverFile; // undefined=変えない / null=消す / File=新しく入れる
      let kind = site ? site.kind || "" : ""; // ""=現場名から自動
      const cl = document.createElement("div");
      cl.className = "fieldLabel strong";
      cl.innerHTML = '現場の画像<span class="opt">任意</span>';
      body.appendChild(cl);
      const coverRow = document.createElement("div");
      coverRow.className = "coverRow";
      body.appendChild(coverRow);
      const coverIn = document.createElement("input");
      coverIn.type = "file";
      coverIn.accept = "image/*";
      coverIn.hidden = true;
      body.appendChild(coverIn);
      const drawCover = async () => {
        if (coverUrl) URL.revokeObjectURL(coverUrl);
        coverUrl = "";
        let src = "";
        if (coverFile) src = coverUrl = URL.createObjectURL(coverFile);
        else if (coverFile === undefined && site) {
          const c = await getCover(site.id);
          if (c) src = coverUrl = URL.createObjectURL(c.thumb);
        }
        const k = SITE_KINDS.find((x) => x.id === (kind || guessSiteKind(nameIn.value))) || SITE_KINDS[0];
        coverRow.innerHTML =
          `<span class="coverPrev${src ? "" : " mock"}"><img src="${src || k.art}" alt=""></span>` +
          `<span class="coverBtns"><button type="button" class="btn btnOutline" data-c="pick">${src ? "画像を変える" : "写真から選ぶ"}</button>` +
          (src ? `<button type="button" class="linkBtn" data-c="del">画像を外す</button>` : `<span class="mutedText">完成予想CG・パースなど。無ければ下の種類の絵が出ます</span>`) +
          `</span>`;
        // iPhone はファイル選択をタップの中で同期的に開く必要がある
        coverRow.querySelector('[data-c="pick"]').addEventListener("click", () => coverIn.click());
        const del = coverRow.querySelector('[data-c="del"]');
        if (del) del.addEventListener("click", () => ((coverFile = null), drawCover()));
      };
      coverIn.addEventListener("change", () => {
        if (coverIn.files[0]) coverFile = coverIn.files[0];
        coverIn.value = "";
        drawCover();
      });
      const kl = document.createElement("div");
      kl.className = "fieldLabel strong";
      kl.innerHTML = '建物の種類<span class="opt">画像が無い時の絵</span>';
      body.appendChild(kl);
      const kinds = document.createElement("div");
      kinds.className = "memberChips";
      body.appendChild(kinds);
      const drawKinds = () => {
        const eff = kind || guessSiteKind(nameIn.value);
        kinds.innerHTML = "";
        SITE_KINDS.forEach((k) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "memberChip" + (k.id === eff ? " on" : "");
          b.textContent = k.label + (k.id === eff && !kind ? "（自動）" : "");
          b.addEventListener("click", () => {
            kind = k.id;
            drawKinds();
            drawCover();
          });
          kinds.appendChild(b);
        });
      };
      nameIn.addEventListener("input", () => {
        if (!kind) {
          drawKinds();
          drawCover();
        }
      });
      drawCover();
      drawKinds();
      const noIn = field("工事番号", site && site.koujiNo, "例：S26492", "text");
      const noHint = document.createElement("div");
      noHint.className = "mutedText";
      noHint.textContent = "経理で使っている番号";
      body.appendChild(noHint);
      // お客様への報告メールの宛名の目安（名前だけ。アドレス・電話は入れない）。任意
      const custIn = field("お客様名（メールの宛名）", site && site.customerName, "例：山田様／○○建設 △△様", "text", "任意");
      const custHint = document.createElement("div");
      custHint.className = "mutedText";
      custHint.textContent = "任意。お客様への報告メールの宛名に使います（名前だけ。メールアドレスや電話は書かない）";
      body.appendChild(custHint);
      const ml = document.createElement("div");
      ml.className = "fieldLabel strong";
      ml.innerHTML = '担当者<span class="req">必須</span>';
      body.appendChild(ml);
      const picked = document.createElement("div");
      picked.className = "memberChips";
      const chips = document.createElement("div");
      chips.className = "memberChips";
      body.appendChild(picked);
      body.appendChild(chips);
      const draw = () => {
        const cands = [...new Set([...memberHistory(), ...(me ? [me] : [])])].filter((n) => !members.includes(n));
        picked.innerHTML = "";
        members.forEach((n) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "memberChip on";
          b.innerHTML = `<span>${esc(n)}</span>${icon(ICONS.x, 16, 2.4)}`;
          b.setAttribute("aria-label", `${n}を外す`);
          b.addEventListener("click", () => {
            members = members.filter((x) => x !== n);
            draw();
          });
          picked.appendChild(b);
        });
        chips.innerHTML = "";
        cands.forEach((n) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "memberChip";
          b.textContent = n;
          b.addEventListener("click", () => {
            members = [...members, n];
            draw();
          });
          chips.appendChild(b);
        });
        const add = document.createElement("button");
        add.type = "button";
        add.className = "memberChip add";
        add.textContent = "＋ 苗字を追加";
        add.addEventListener("click", () => {
          const v = (prompt("担当者の苗字（同じ苗字の人がいる時は「佐藤（大）」のように）") || "").trim();
          if (v && !members.includes(v)) members.push(v);
          draw();
        });
        chips.appendChild(add);
      };
      draw();
      const hint = document.createElement("div");
      hint.className = "mutedText";
      hint.textContent = "工事番号を入れると、上司の画面（スマホ含む）や、同じ現場の他の人とつながります。二人以上で担当する時は、全員が同じ工事番号を入れてください。";
      body.appendChild(hint);
      // 途中から担当する現場（担当交代・途中参加・アプリ導入前から進んでいる現場）用。
      // 前の工程にチェックを自動で付けると、誰がいつ確認したかの記録が実際と合わなくなるので「導入前」として数えないだけにする
      let startGroup = site ? site.startGroup || 0 : 0;
      const sl = document.createElement("div");
      sl.className = "fieldLabel strong";
      sl.textContent = "記録を始めた段階";
      body.appendChild(sl);
      const sg = document.createElement("div");
      sg.className = "startGroups";
      body.appendChild(sg);
      const sgHint = document.createElement("div");
      sgHint.className = "mutedText";
      body.appendChild(sgHint);
      const drawSg = () => {
        sg.innerHTML = "";
        GROUPS.forEach((g, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "startGroup" + (i === startGroup ? " on" : i < startGroup ? " pre" : "");
          b.textContent = g.name;
          b.addEventListener("click", () => {
            startGroup = i;
            drawSg();
          });
          sg.appendChild(b);
        });
        sgHint.textContent = startGroup
          ? `「${GROUPS[startGroup].name}」より前は「導入前」として、進み具合・撮り忘れに数えません（チェックは付きません）。`
          : "着工から記録する現場は「基礎」のままでOK。途中から担当する現場だけ変えてください。";
      };
      drawSg();
      body.appendChild(
        sheetButton(site ? "変更する" : "登録する", "btnPrimary btnLarge", () => {
          const offer = !site && sharedOfferFor(noIn.value);
          if (offer && (nameIn.value.trim() !== offer.name || startGroup !== (offer.start_group || 0)) && confirm(`${offer.owner}さんが同じ工事番号を「${offer.name}」（${(GROUPS[offer.start_group || 0] || GROUPS[0]).name}から記録）で登録しています。\n現場名と記録を始めた段階をそろえますか？`)) {
            nameIn.value = offer.name;
            startGroup = offer.start_group || 0;
            if (offer.kind) kind = offer.kind;
            drawSg();
            drawKinds();
          }
          const name = nameIn.value.trim();
          if (!name) {
            toast("現場名を入れてください");
            nameIn.focus();
            return;
          }
          if (!members.length) {
            toast("担当者を1人以上選んでください");
            return;
          }
          const dupNo = normKoujiNo(noIn.value) && (activeSitesCache || []).find((x) => x.id !== (site && site.id) && normKoujiNo(x.koujiNo) === normKoujiNo(noIn.value));
          if (dupNo && !confirm(`「${dupNo.name}」と同じ工事番号です。別の現場なら番号を確かめてください（同じ番号の現場は、チェックの記録が1つにまとまります）。\nこのまま登録しますか？`)) {
            noIn.focus();
            return;
          }
          if (!normKoujiNo(noIn.value) && !confirm("工事番号は必須です（分からない時は木村に聞いてください）。\n工事番号が無いと、上司のスマホの見守りに出ず、同じ現場の人ともつながりません。\n\n今は空のまま登録して、あとで「現場の管理」から入れますか？")) {
            noIn.focus();
            return;
          }
          addMemberHistory(members);
          close();
          if (coverUrl) URL.revokeObjectURL(coverUrl);
          resolve({ name, koujiNo: normKoujiNo(noIn.value), customerName: custIn.value.trim(), members, startGroup, kind, coverFile });
        })
      );
      body.appendChild(
        sheetButton("キャンセル", "btnSecondary", () => {
          if (coverUrl) URL.revokeObjectURL(coverUrl);
          close();
          resolve(null);
        })
      );
      if (!site) setTimeout(() => nameIn.focus(), 50);
    }, () => {
      if (coverUrl) URL.revokeObjectURL(coverUrl);
      resolve(null);
    });
  });
}

// いま表示している画面を、現場が変わった内容で描き直す。siteChanged：別の現場に切り替えた時
function rerenderCurrentView(siteChanged = false) {
  if (siteChanged && currentView === "groupView") return openGroup(currentGroupId); // 新しい現場で最後に見ていた項目を開く（前の現場の項目で上書きしない）
  const fns = {
    dashView: renderDash,
    manualView: renderManual,
    albumView: renderAlbum,
    requiredView: () => renderRequired(true),
    reportView: renderReport,
    reportPastView: goReport,
    siteManageView: renderSiteManage,
    groupView: () => openGroup(currentGroupId, groupItems[currentItemIdx] && groupItems[currentItemIdx].id),
  };
  if (fns[currentView]) fns[currentView]();
}

// 描画の世代番号。await の間に次の描画が始まったら古い方は画面を触らない（写真が2倍に並ぶのを防ぐ）
const renderGen = { album: 0, report: 0, manage: 0, dash: 0 };

/* ---------- 現場の管理 ---------- */

function openSiteManage() {
  renderSiteManage();
  openSubView("siteManageView");
}

async function renderSiteManage() {
  const gen = ++renderGen.manage;
  const sites = await getSites();
  const photosBySite = {};
  for (const site of sites) photosBySite[site.id] = await getSitePhotos(site.id);
  if (gen !== renderGen.manage) return;
  const list = $("manageList");
  list.innerHTML = "";
  if (!sites.length) list.innerHTML = '<div class="emptyState"><div class="emptyText">まだ現場が登録されていません。</div></div>';
  for (const site of sites) {
    const photos = photosBySite[site.id];
    const card = document.createElement("div");
    card.className = "siteCard manageCard";
    card.innerHTML =
      `<div class="siteCardHead"><span class="siteName">${esc(site.name)}</span>` +
      (site.id === currentSiteId ? '<span class="badge badgeOk">今の現場</span>' : site.archived ? '<span class="badge badgeMuted">完工</span>' : "") +
      `</div>${site.archived && site.completedAt ? `<div class="siteMeta">完工 ${fmtDate(site.completedAt)}</div>` : ""}<div class="siteMeta">${site.koujiNo ? `工事番号 ${esc(site.koujiNo)} ・ ` : '<span class="warnInline">工事番号なし</span> ・ '}担当 ${esc((site.members || []).join("・") || "未登録")}</div>` +
      `<div class="siteMeta">登録 ${fmtDate(toDateKey(new Date(site.createdAt)))} ・ 写真 ${photos.length}枚（約${(photos.reduce((t, p) => t + (p.blob ? p.blob.size : 0) + (p.thumb ? p.thumb.size : 0), 0) / 1048576).toFixed(1)}MB）</div>` +
      `<div class="manageBtns"></div>`;
    const btns = card.querySelector(".manageBtns");
    const add = (label, cls, fn) => {
      const b = document.createElement("button");
      b.className = `btn ${cls}`;
      b.textContent = label;
      b.addEventListener("click", fn);
      btns.appendChild(b);
    };
    if (!site.archived && site.id !== currentSiteId) add("今の現場にする", "btnOutline", () => setCurrentSite(site.id));
    add("現場の情報を変更", "btnSecondary", async () => {
      const res = await editSiteSheet(site);
      if (!res) return;
      const { coverFile, ...info } = res;
      Object.assign(site, info);
      await dbPut("sites", site);
      await saveCover(site.id, coverFile);
      await refreshSites();
      renderSiteManage();
    });
    if (!site.archived) add(isPaused(site) ? "工事を再開" : "休工にする", "btnSecondary", async () => {
      await togglePause(site);
      renderSiteManage();
    });
    add(site.archived ? "進行中に戻す" : "完工にする", "btnSecondary", async () => {
      if (site.archived) {
        if (!confirm(`「${site.name}」を進行中に戻しますか？`)) return;
        site.archived = false;
        delete site.completedAt;
        await dbPut("sites", site);
        toast("進行中に戻しました");
        await refreshSites();
        renderSiteManage();
        notifyStatus(site, { status: "active" }, "進行中に戻したことを上司に知らせる");
        return;
      }
      openCompleteSheet(site, photos);
    });
    const stored = photos.filter((p) => p.blob && !p.imageRemoved);
    if (stored.length) add(`写真を片付ける（約${(stored.reduce((t, p) => t + p.blob.size + (p.thumb ? p.thumb.size : 0), 0) / 1048576).toFixed(0)}MB）`, "btnSecondary", () => cleanupSitePhotos(site, stored));
    const del = document.createElement("button");
    del.className = "btn btnDanger manageDel";
    del.textContent = "この現場を削除";
    card.appendChild(del);
    del.addEventListener("click", async () => {
      if (stored.length && confirm(`「${site.name}」には写真が${stored.length}枚あります。削除すると写真もチェックも戻せません。\n\n先に「写真を片付ける」でバックアップを作りますか？`)) {
        cleanupSitePhotos(site, stored);
        return;
      }
      if (!confirm(`「${site.name}」と写真${photos.length}枚・チェック・メモ・報告の記録をすべて削除します。元に戻せません。よろしいですか？`)) return;
      if (!confirm(`最終確認：「${site.name}」を本当に削除しますか？`)) return;
      const reports = await dbGetAll("reports", "siteId", site.id);
      const checks = await dbGetAll("checks", "siteId", site.id);
      await dbDeleteMany("photos", photos.map((p) => p.id));
      await dbDeleteMany("reports", reports.map((r) => r.id));
      await dbDeleteMany("checks", checks.map((r) => r.key));
      await dbDeleteMany("sites", [site.id]);
      rememberDeletedSite(site.id);
      dismissSharedOffer(site.koujiNo); // 自分の写しを消しても、共有の候補にまた出さない
      // 置き場所の自分の記録にも「消した」と残す（別の端末で作り直さないように。別の端末の現場そのものは消さない）
      if (gasOn())
        gasCall({ action: "putStates", states: [{ key: stateKeyOf(site), kouji_no: normKoujiNo(site.koujiNo), site_id: site.id, site: site.name, updated_at: new Date().toISOString(), state: JSON.stringify({ v: 1, deleted: true, site: { id: site.id, name: site.name, koujiNo: site.koujiNo || "" }, items: {} }) }] }).catch(() => {});
      toast("現場を削除しました");
      await refreshSites();
      renderSiteManage();
    });
    list.appendChild(card);
  }
  fitNames();
}

/* ---------- 写真のマス目（アルバム・報告で共通） ---------- */

// 写真の見出し：品質写真はチェック項目、報告写真は工程名
function photoTitle(ph) {
  if (isRecordPhoto(ph) && ph.checkKey) return checkTextOf(ph.itemId, ph.checkKey);
  return processOf(ph.processId).name;
}

// 説明つきのカード（2列表示・報告の工程ページ）
// 写真のマス目を指で横になぞると、まとめて選ぶ／外す（最初に触れた写真の逆の状態にそろえる）。縦に動かした時はふつうにスクロール
function attachDragSelect(grid, isOn, setOn) {
  // 同じマス目を描き直すたびに呼ばれるので、処理は1回だけ付け、使う関数だけ差し替える
  grid._drag = { isOn, setOn };
  if (grid._dragAttached) return;
  grid._dragAttached = true;
  isOn = (id) => grid._drag.isOn(id);
  setOn = (id, on) => grid._drag.setOn(id, on);
  let start = null;
  let mode = null;
  let target = false;
  let touched = new Set();
  const apply = (id) => {
    if (touched.has(id)) return;
    touched.add(id);
    if (isOn(id) !== target) setOn(id, target);
  };
  grid.addEventListener(
    "touchstart",
    (e) => {
      const c = e.target.closest("[data-id]");
      if (!c || e.target.closest(".photoMenu, .custPill")) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY, id: c.dataset.id };
      mode = null;
      touched = new Set();
    },
    { passive: true }
  );
  grid.addEventListener(
    "touchmove",
    (e) => {
      if (!start) return;
      const t = e.touches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (!mode) {
        if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
          mode = "select";
          target = !isOn(start.id);
          apply(start.id);
        } else if (Math.abs(dy) > 12) mode = "scroll";
      }
      if (mode === "select") {
        e.preventDefault();
        const el = document.elementFromPoint(t.clientX, t.clientY);
        const c = el && el.closest("[data-id]");
        if (c && grid.contains(c)) apply(c.dataset.id);
      }
    },
    { passive: false }
  );
  grid.addEventListener("touchend", () => {
    start = null;
    mode = null;
  });
}

function photoCard(ph, opts) {
  const card = document.createElement("button");
  card.dataset.id = ph.id;
  card.className = "photoCard" + (opts.selected && opts.selected.has(ph.id) ? " selected" : "");
  const kind = isRecordPhoto(ph) ? '<span class="kindLabel record">品質</span>' : '<span class="kindLabel report">報告</span>';
  const mark = ph.reportId ? '<span class="cardMark">報告済</span>' : ph.sendPick ? '<span class="cardMark use">送る</span>' : "";
  card.innerHTML =
    `<span class="photoCardImg"><img src="${blobUrl(opts.bucket, ph.thumb)}" alt=""><span class="check">${icon(ICONS.check, 18, 3)}</span></span>` +
    `<span class="photoCardInfo">` +
    (opts.compact
      ? ""
      : `<span class="photoCardTags">${opts.showKind ? kind : ""}<span class="procPill">${esc(processOf(ph.processId).short)}</span>${mark}</span>` +
        `<span class="photoCardTitle">${esc(photoTitle(ph))}</span>`) +
    `<span class="photoCardDate">${esc(fmtDateTime(ph.takenAt))}</span>` +
    (opts.custToggle && !isRecordPhoto(ph) ? `<span class="custPill${ph.custOff ? "" : " on"}" role="button">${ph.custOff ? "上司だけ" : "お客様にも"}</span>` : "") +
    `</span>` +
    `<span class="photoMenu" role="button" aria-label="メニュー">${icon(ICONS.dotsV, 20)}</span>`;
  card.querySelector(".photoMenu").addEventListener("click", (e) => {
    e.stopPropagation();
    openPhotoViewer(ph.blob, opts.actions ? opts.actions(ph) : []);
  });
  const cp = card.querySelector(".custPill");
  if (cp)
    cp.addEventListener("click", async (e) => {
      e.stopPropagation();
      ph.custOff = !ph.custOff;
      cp.classList.toggle("on", !ph.custOff);
      cp.textContent = ph.custOff ? "上司だけ" : "お客様にも";
      await dbPut("photos", ph);
      if (opts.onCustToggle) opts.onCustToggle(ph);
    });
  card.addEventListener("contextmenu", (e) => e.preventDefault());
  card.addEventListener("click", () => opts.onTap(ph, card));
  return card;
}

// opts: { bucket, selected:Set, onTap(ph, cell), actions(ph) → ビューアのボタン, showKind }
function photoCell(ph, opts) {
  const cell = document.createElement("button");
  cell.dataset.id = ph.id;
  cell.className = "photoCell" + (opts.selected && opts.selected.has(ph.id) ? " selected" : "");
  const kind = isRecordPhoto(ph) ? '<span class="cellKind record">品質</span>' : '<span class="cellKind report">報告</span>';
  cell.innerHTML =
    `<img src="${blobUrl(opts.bucket, ph.thumb)}" alt="">` +
    `<span class="check">${icon(ICONS.check, 18, 3)}</span>` +
    (opts.showKind ? kind : "") +
    (ph.reportId ? '<span class="cellDone">報告済</span>' : ph.forReport && isRecordPhoto(ph) ? '<span class="cellDone use">送る写真</span>' : "") +
    `<span class="photoTag">${esc(processOf(ph.processId).short)}</span>` +
    `<span class="photoDate">${fmtDate(ph.dateKey)}</span>` +
    `<span class="photoMenu small" role="button" aria-label="メニュー">${icon(ICONS.dotsV, 18)}</span>`;
  cell.querySelector(".photoMenu").addEventListener("click", (e) => {
    e.stopPropagation();
    openPhotoViewer(ph.blob, opts.actions ? opts.actions(ph) : []);
  });
  // 長押しで拡大（工程の変更・削除など）、通常タップは選択
  let pressTimer = null;
  let longPressed = false;
  cell.addEventListener("touchstart", () => {
    longPressed = false;
    pressTimer = setTimeout(() => {
      longPressed = true;
      openPhotoViewer(ph.blob, opts.actions ? opts.actions(ph) : []);
    }, 450);
  }, { passive: true });
  const cancel = () => clearTimeout(pressTimer);
  cell.addEventListener("touchend", cancel);
  cell.addEventListener("touchmove", cancel, { passive: true });
  cell.addEventListener("contextmenu", (e) => e.preventDefault());
  cell.addEventListener("click", () => {
    if (longPressed) return;
    opts.onTap(ph, cell);
  });
  return cell;
}

// 写真1枚へのよくある操作（拡大画面のボタン）。after は操作後に描き直す処理
function photoActions(ph, after) {
  return [
    {
      label: "工程を変更",
      cls: "btnPrimary",
      onClick: () => pickProcessSheet("この写真の工程を変更", (pid) => retagPhotos([ph.id], pid, after)),
    },
    {
      label: "削除",
      cls: "btnDanger",
      onClick: async () => {
        if (!confirm("この写真を削除しますか？")) return false;
        await dbDeleteMany("photos", [ph.id]);
        if (typeof loadSiteChecks === "function") await loadSiteChecks();
        await after();
        toast("写真を削除しました");
      },
    },
  ];
}

// 写真の工程を付け替える（違う工程で撮ってしまった時用）
function pickProcessSheet(title, onPick) {
  openSheet(title, (body, close) => {
    PROCESSES.forEach((p) => {
      const g = groupOfProcess(p.id);
      if (g.cats[0] === p.id) {
        const label = document.createElement("div");
        label.className = "pickGroupLabel";
        label.textContent = g.name;
        body.appendChild(label);
      }
      const b = document.createElement("button");
      b.className = "pickItem";
      b.innerHTML = `<span><span class="processNo">${p.no}</span>${esc(p.name)}</span>`;
      b.addEventListener("click", () => {
        close();
        onPick(p.id);
      });
      body.appendChild(b);
    });
    body.appendChild(sheetButton("キャンセル", "btnSecondary", close));
  });
}

async function retagPhotos(ids, pid, after) {
  const photos = (await Promise.all(ids.map((id) => dbGet("photos", id)))).filter(Boolean);
  photos.forEach((p) => {
    p.processId = pid;
    retagFields(p, pid);
  });
  await dbPutMany("photos", photos);
  await after();
  toast(`${photos.length}枚を「${processOf(pid).name}」に変更しました`);
}
// 工程を変えた報告写真の、項目の印（別の工程の項目なら外す。未振り分けにした時も外す）
function retagFields(p, pid) {
  if (!isRecordPhoto(p) && p.itemId) {
    const it = manualMeta && manualMeta.items.find((x) => x.id === p.itemId);
    if (!it || it.cat !== pid) delete p.itemId;
  }
}

function safeFileName(s) {
  return s.replace(/[\\/:*?"<>|\s]/g, "");
}

// 写真を工程順・撮影順に並べ、書き出し用のファイル名を付ける。
// 項目が分かる写真（項目ページから撮った報告写真・品質写真）は、名前に項目名も入れる（Box で名前から何の写真か探せるように。20文字まで）。
// legacy：v119 までの名前（項目名なし）。送った時の名前を写真に残していない古い報告を、Box と同じ名前で保存し直す時に使う
function photoItemLabel(p) {
  const it = p.itemId && manualMeta && manualMeta.items.find((x) => x.id === p.itemId);
  return it ? safeFileName(String(it.name).replace(/_/g, "・")).slice(0, 20) : "";
}
function photoFiles(site, photos, opts = {}) {
  const sorted = photos.filter((p) => p.blob).sort((a, b) => processOf(a.processId).no - processOf(b.processId).no || (a.takenAt < b.takenAt ? -1 : 1));
  const counters = {};
  return sorted.map((p) => {
    const short = processOf(p.processId).short;
    counters[short] = (counters[short] || 0) + 1;
    const item = opts.legacy ? "" : photoItemLabel(p);
    const name = safeFileName(`${site.name}_${short}_${item ? item + "_" : ""}${fmtMMDD(p.dateKey)}_${pad2(counters[short])}_${p.id.slice(0, 6)}.jpg`);
    return { photo: p, file: new File([p.blob], name, { type: "image/jpeg" }) };
  });
}

async function sharePhotos(site, photos) {
  if (!photos.length) {
    toast("保存する写真を選んでください");
    return;
  }
  const legacy = new Map(photoFiles(site, photos.filter((p) => p.reportId && !p.sentName), { legacy: true }).map((e) => [e.photo.id, e.file]));
  const files = photoFiles(site, photos).map((e) =>
    e.photo.reportId && e.photo.sentName ? new File([e.photo.blob], e.photo.sentName, { type: "image/jpeg" }) : legacy.get(e.photo.id) || e.file
  );
  if (!files.length) {
    toast("選んだ写真は片付け済みのため、保存できません");
    return;
  }
  if (navigator.canShare && navigator.canShare({ files })) {
    try {
      await navigator.share({ files });
    } catch (e) {
      /* キャンセル */
    }
    return;
  }
  // 共有シートが使えない環境（PCのブラウザ等）はダウンロードで代用
  files.forEach((f) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

/* ---------- 写真タブ：今の現場のアルバム ---------- */

const ALBUM_COLS_KEY = "genba-photo-album-cols";
const albumState = { kind: "all", group: "all", sort: "new", cols: getSetting(ALBUM_COLS_KEY) === "3" ? 3 : 2 };
const albumSel = new Set();
let albumPhotos = [];

function goAlbum() {
  albumSel.clear();
  renderAlbum();
  showView("albumView");
}

// 写真要のチェックのうち、品質写真が撮れている数（該当なしにした工程は数えない）
// 「この現場では撮影不要」にした写真要のチェック（チェック記録の noPhoto に、いつ・誰がを残す）
// チェックごとの該当なし（項目はあるが、このチェックはこの現場に無い）。rec.naChecks[key] = { at, by, off? }
function isNaCheck(rec, key) {
  const v = rec && rec.naChecks && rec.naChecks[key];
  return !!(v && !v.off);
}
async function toggleNaCheck(it, key) {
  const rec = checkRecOf(it.id);
  rec.naChecks = rec.naChecks || {};
  const on = isNaCheck(rec, key);
  rec.naChecks[key] = { at: new Date().toISOString(), by: getSetting(USER_NAME_KEY), ...(on ? { off: true } : {}) };
  // 該当なしにしたら付けていたチェックは外す（戻しても付け直さない）
  if (!on && rec.marks) delete rec.marks[key];
  await saveCheckRec(rec);
}

function photoSkipped(rec, key) {
  const v = rec && rec.noPhoto && rec.noPhoto[key];
  return !!(v && !v.off);
}

async function recordCoverage(siteId) {
  if (!manualMeta) return null;
  const recs = Object.fromEntries((await dbGetAll("checks", "siteId", siteId)).map((r) => [r.itemId, r]));
  const photos = (await getSitePhotos(siteId)).filter(isRecordPhoto);
  const site = (await getSites()).find((x) => x.id === siteId);
  const preCats = new Set(GROUPS.slice(0, (site && site.startGroup) || 0).flatMap((g) => g.cats));
  let total = 0;
  let done = 0;
  manualMeta.items.forEach((it) => {
    if ((recs[it.id] && recs[it.id].na) || preCats.has(it.cat)) return;
    ((it.text && it.text.checks) || []).forEach((c) => {
      if (c.photo !== "要" || photoSkipped(recs[it.id], checkKey("checks", c)) || isNaCheck(recs[it.id], checkKey("checks", c))) return;
      total++;
      if (photos.some((p) => p.itemId === it.id && p.checkKey === checkKey("checks", c)) || othersWithPhoto(site, it.id, checkKey("checks", c)).length) done++;
    });
  });
  return { total, done };
}

async function renderAlbum() {
  const gen = ++renderGen.album;
  const site = await refreshSites();
  const all = site ? await getSitePhotos(site.id) : [];
  const cov = site ? await recordCoverage(site.id) : null;
  if (gen !== renderGen.album) return;
  releaseUrls("album");
  const grid = $("albumGrid");
  grid.innerHTML = "";
  const empty = $("albumEmpty");
  if (!site) {
    $("albumStats").innerHTML = "";
    $("albumKinds").innerHTML = "";
    $("albumChips").innerHTML = "";
    $("albumHeading").textContent = "";
    $("albumCount").textContent = "";
    empty.hidden = false;
    empty.innerHTML = '<div class="emptyTitle">担当現場を登録しましょう</div><div class="emptyText">上の「今の現場」から現場を登録すると、写真がここにまとまります。</div>';
    $("albumBar").hidden = true;
    return;
  }
  const nReport = all.filter((p) => !isRecordPhoto(p)).length;
  const nRecord = all.length - nReport;
  $("albumStats").innerHTML =
    `<div class="statBox"><span class="kindLabel record">品質</span><b>${nRecord}</b>枚</div>` +
    `<div class="statBox"><span class="kindLabel report">報告</span><b>${nReport}</b>枚</div>` +
    (cov
      ? `<button class="statBox wide statLink" id="albumReqBtn"><span>写真要の品質写真</span><b>${cov.done}</b>/${cov.total}<span class="statBar"><span style="width:${cov.total ? Math.round((cov.done / cov.total) * 100) : 0}%"></span></span><span class="statPct">${cov.total ? Math.round((cov.done / cov.total) * 100) : 0}%</span><span class="statGo">一覧${icon(ICONS.chevron, 14)}</span></button>`
      : "");

  if ($("albumReqBtn")) $("albumReqBtn").addEventListener("click", () => openRequired("all"));
  const kinds = $("albumKinds");
  kinds.innerHTML = "";
  [["all", "すべて"], ["record", "品質写真"], ["report", "報告写真"]].forEach(([k, label]) => {
    const b = document.createElement("button");
    b.className = "segBtn" + (albumState.kind === k ? " active" : "");
    b.textContent = label;
    b.addEventListener("click", () => {
      albumState.kind = k;
      renderAlbum();
    });
    kinds.appendChild(b);
  });

  const byKind = all.filter((p) => albumState.kind === "all" || (albumState.kind === "record" ? isRecordPhoto(p) : !isRecordPhoto(p)));
  const groupsWith = GROUPS.filter((g) => byKind.some((p) => g.cats.includes(p.processId)));
  if (albumState.group !== "all" && !groupsWith.some((g) => g.id === albumState.group)) albumState.group = "all";
  const chips = $("albumChips");
  chips.innerHTML = "";
  // 大分類はイラスト付きのタイル（写真がない大分類は薄く表示して押せない）
  [{ id: "all", name: "すべて" }, ...GROUPS].forEach((g) => {
    const b = document.createElement("button");
    const has = g.id === "all" || groupsWith.some((x) => x.id === g.id);
    b.className = "groupChip" + (albumState.group === g.id ? " active" : "") + (has ? "" : " empty");
    b.disabled = !has;
    b.innerHTML = `<span class="groupChipArt">${g.id === "all" ? icon(ICONS.grid2, 24) : groupArt(g, 30)}</span><span>${esc(g.name)}</span>`;
    b.addEventListener("click", () => {
      albumState.group = g.id;
      renderAlbum();
    });
    chips.appendChild(b);
  });
  chips.hidden = false; // 写真がなくても大分類のタイルは並べておく（写真のない大分類は薄く表示）

  albumPhotos = byKind.filter((p) => albumState.group === "all" || groupOf(albumState.group).cats.includes(p.processId));
  const sorters = {
    new: (a, b) => (a.takenAt < b.takenAt ? 1 : -1),
    old: (a, b) => (a.takenAt < b.takenAt ? -1 : 1),
    proc: (a, b) => processOf(a.processId).no - processOf(b.processId).no || (a.takenAt < b.takenAt ? 1 : -1),
  };
  albumPhotos.sort(sorters[albumState.sort]);
  $("albumSort").value = albumState.sort;
  $("albumColsBtn").innerHTML = icon(albumState.cols === 2 ? ICONS.grid3 : ICONS.grid2, 22);
  $("albumColsBtn").setAttribute("aria-label", albumState.cols === 2 ? "3列で表示" : "2列で表示");
  grid.className = "photoGrid" + (albumState.cols === 2 ? " cols2" : "");
  const gName = albumState.group === "all" ? "" : groupOf(albumState.group).name;
  const kName = { all: "写真", report: "報告写真", record: "品質写真" }[albumState.kind];
  $("albumHeading").textContent = `${gName ? gName + "の" : ""}${kName}`;
  $("albumCount").textContent = `${albumPhotos.length}枚あります。`;
  const maker = albumState.cols === 2 ? photoCard : photoCell;
  albumPhotos.forEach((ph) =>
    grid.appendChild(
      maker(ph, {
        bucket: "album",
        selected: albumSel,
        showKind: true,
        actions: (p) => photoActions(p, renderAlbum),
        onTap: (p, cell) => {
          if (albumSel.has(p.id)) albumSel.delete(p.id);
          else albumSel.add(p.id);
          cell.classList.toggle("selected", albumSel.has(p.id));
          updateAlbumBar();
        },
      })
    )
  );
  attachDragSelect(
    grid,
    (id) => albumSel.has(id),
    (id, on) => {
      if (on) albumSel.add(id);
      else albumSel.delete(id);
      const c = grid.querySelector(`[data-id="${id}"]`);
      if (c) c.classList.toggle("selected", on);
      updateAlbumBar();
    }
  );
  empty.hidden = albumPhotos.length > 0;
  if (!albumPhotos.length) {
    empty.innerHTML = all.length
      ? '<div class="emptyText">この条件の写真はありません。</div>'
      : '<div class="emptyTitle">まだ写真がありません</div><div class="emptyText">品質写真は工程マニュアルの「写真要」のチェック横、報告写真は報告タブの「写真を入れる」から入れられます。</div>';
  }
  [...albumSel].forEach((id) => {
    if (!all.some((p) => p.id === id)) albumSel.delete(id);
  });
  updateAlbumBar();
}

function updateAlbumBar() {
  $("albumBar").hidden = albumSel.size === 0;
  $("albumSelCount").textContent = albumSel.size;
}

async function albumSelected() {
  return (await Promise.all([...albumSel].map((id) => dbGet("photos", id)))).filter(Boolean);
}

function albumRetag() {
  const ids = [...albumSel];
  pickProcessSheet(`選んだ${ids.length}枚の工程を変更`, async (pid) => {
    albumSel.clear();
    await retagPhotos(ids, pid, renderAlbum);
  });
}

async function albumDelete() {
  if (!confirm(`選んだ写真${albumSel.size}枚を削除します。元に戻せません。よろしいですか？`)) return;
  const n = albumSel.size;
  await dbDeleteMany("photos", [...albumSel]);
  albumSel.clear();
  if (typeof loadSiteChecks === "function") await loadSiteChecks();
  await renderAlbum();
  toast(`${n}枚を削除しました`);
}

/* ---------- 撮影 ---------- */

let shootProcessId = null;
let lastShotId = null;

// 品質写真の撮影先（工程マニュアルの「写真要」チェックから撮るとき）。通常の撮影では null
let recordTarget = null;

/* ---------- 撮影中にアプリが読み込み直された時の対策 ----------
   メモリの少ない iPhone では、カメラから戻った時にアプリ（ページ）が読み込み直されることがあり、
   その時は撮った写真がアプリに渡されず失われる（取り戻す方法は無い）。
   せめて「保存されなかった」ことを伝え、撮っていた場所へ戻すため、カメラを開く前に行き先を控えておく */
const PENDING_SHOT_KEY = "genba-photo-pending-shot";
function markPendingShot(info) {
  try {
    sessionStorage.setItem(PENDING_SHOT_KEY, JSON.stringify({ ...info, siteId: currentSiteId, at: Date.now() }));
  } catch (e) {}
}
function clearPendingShot() {
  try {
    sessionStorage.removeItem(PENDING_SHOT_KEY);
  } catch (e) {}
}
// カメラを閉じた（撮らずにキャンセルした）時は控えを消す。撮った時は change の処理で消える
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  setTimeout(() => {
    if (!$("processing") || $("processing").hidden) clearPendingShot();
  }, 4000);
});
async function checkPendingShot() {
  let p = null;
  try {
    p = JSON.parse(sessionStorage.getItem(PENDING_SHOT_KEY) || "null");
  } catch (e) {}
  clearPendingShot();
  if (!p || Date.now() - p.at > 15 * 60 * 1000) return false;
  alert("撮影中にアプリが読み込み直されたため、写真を保存できませんでした。\nお手数ですが、もう一度撮影してください。");
  if (p.siteId && p.siteId !== currentSiteId) await setCurrentSite(p.siteId);
  const it = p.itemId && manualMeta && manualMeta.items.find((x) => x.id === p.itemId);
  if (it) {
    currentMTab = "check";
    await openGroup(groupOfProcess(it.cat).id, it.id);
  } else if (typeof p.processId === "string") {
    await openIntake({ pid: p.processId, itemId: p.reportItemId || null });
  }
  return true;
}

function startRecordCamera(it, key) {
  recordTarget = { siteId: currentSiteId, itemId: it.id, checkKey: key };
  shootProcessId = it.cat;
  markPendingShot({ itemId: it.id, processId: it.cat });
  $("cameraInput").click();
}

function startRecordLibrary(it, key) {
  recordTarget = { siteId: currentSiteId, itemId: it.id, checkKey: key };
  shootProcessId = it.cat;
  markPendingShot({ itemId: it.id, processId: it.cat });
  $("recordLibraryInput").click();
}

function startCamera(pid) {
  recordTarget = null;
  shootProcessId = pid;
  markPendingShot({ processId: pid, reportItemId }); // 項目ページから入った時は、読み込み直しのあとも項目を付ける
  $("cameraInput").click();
}

async function onCameraPicked() {
  const input = $("cameraInput");
  const file = input.files[0];
  input.value = "";
  clearPendingShot();
  if (!file || shootProcessId === null || !currentSiteId) return; // shootProcessId が空文字なら「未振り分け」で撮る
  setProcessing(true);
  if (recordTarget) {
    await saveRecordPhoto(file, new Date());
    setProcessing(false);
    return;
  }
  try {
    const fromItem = reportItemFor(shootProcessId);
    const rec = await makePhotoRecord(file, currentSiteId, shootProcessId, new Date(), fromItem ? { itemId: fromItem.id } : {});
    await dbPut("photos", rec);
    lastShotId = rec.id;
    await renderShot(rec);
    showView("shotView");
  } catch (e) {
    console.error(e);
    alert("写真を保存できませんでした。もう一度撮影してください。");
  } finally {
    setProcessing(false);
  }
}

async function onRecordLibraryPicked() {
  const input = $("recordLibraryInput");
  const files = [...input.files];
  input.value = "";
  clearPendingShot();
  const target = recordTarget;
  if (!files.length || !target) return;
  setProcessing(true, "写真を取り込み中...");
  let ok = 0;
  for (const [i, file] of files.entries()) {
    const taken = (await readExifDate(file)) || (file.lastModified ? new Date(file.lastModified) : new Date());
    // 最後の1枚だけ普段どおり知らせる（途中はまとめて保存）
    if (await saveRecordPhoto(file, taken, target, i < files.length - 1)) ok++;
  }
  if (files.length > 1) toast(`品質写真を${ok}枚保存しました`);
  setProcessing(false);
}

async function renderShot(rec) {
  releaseUrls("shot");
  const p = processOf(shootProcessId);
  $("shotTitle").textContent = p.name;
  $("shotGuide").innerHTML = shootProcessId ? guideHtml(p, { report: true, record: false }) : ""; // 未振り分けの時は撮影メモなし
  const current = unreported(await getSitePhotos(currentSiteId))
    .filter((ph) => ph.processId === shootProcessId && !isRecordPhoto(ph))
    .sort((a, b) => (a.takenAt < b.takenAt ? 1 : -1));
  if (rec) {
    $("shotPreview").src = blobUrl("shot", rec.blob);
    $("shotStatus").textContent = `報告写真を保存しました（この工程 ${current.length}枚目）`;
  } else {
    $("shotPreview").removeAttribute("src");
    $("shotStatus").textContent = `取り消しました（この工程 ${current.length}枚）`;
  }
  $("shotUndoBtn").hidden = !rec;
  const strip = $("shotStrip");
  strip.innerHTML = "";
  current.slice(0, 12).forEach((ph) => {
    const img = document.createElement("img");
    img.src = blobUrl("shot", ph.thumb);
    img.alt = "";
    img.addEventListener("click", () =>
      openPhotoViewer(ph.blob, [
        {
          label: "この写真を削除",
          cls: "btnDanger",
          onClick: async () => {
            if (!confirm("この写真を削除しますか？")) return false;
            await dbDeleteMany("photos", [ph.id]);
            if (lastShotId === ph.id) lastShotId = null;
            await renderShot(lastShotId ? await dbGet("photos", lastShotId) : null);
            toast("写真を削除しました");
          },
        },
      ])
    );
    strip.appendChild(img);
  });
}

async function undoLastShot() {
  if (!lastShotId) return;
  await dbDeleteMany("photos", [lastShotId]);
  lastShotId = null;
  await renderShot(null);
}

function pickOtherProcess() {
  if (!currentSite()) return;
  pickProcessSheet("どの工程を撮りますか", (pid) => {
    setSetting(lastProcKey(), pid);
    startCamera(pid);
  });
}

function leaveShot() {
  releaseUrls("shot");
  lastShotId = null;
  // 撮影中に「別の工程で撮る」で変えていたら、報告タブでもその工程を選んだ状態に戻る
  if (reportSel && shootProcessId !== null) {
    reportSel.pid = shootProcessId;
    if (shootProcessId) reportSel.extra.add(shootProcessId);
  }
  goReport();
}

// 「取り込む」で写真を選んだら、押した時に選んでいた工程（「未振り分け」なら工程なし）にそのまま入れる
async function onLibraryPicked() {
  const input = $("libraryInput");
  const files = Array.from(input.files || []);
  input.value = "";
  const pid = libraryPid;
  libraryPid = null;
  if (!files.length || !currentSiteId || pid === null) return;
  await importReportPhotos(files, pid);
}

/* ---------- 報告タブ：今週の報告（1枚の流れ） ---------- */
// ① 写真を入れる（必須）→ ② 工程ごとの様子（任意）→ ③ 送る。
// 報告に入る写真（報告候補）＝報告写真 ＋ 古い版で「報告に使う」を付けた品質写真。
// 今週入れた写真は最初から全部送る（sendPick が true）。送らない写真だけ押して外す

let reportPastId = null;
let pastPhotos = [];                        // 過去の報告の画面に出している写真

function sendPicks(photos) {
  return unreported(photos).filter((p) => p.sendPick);
}

function goReport() {
  renderReport();
  showView("reportView");
}

// 書きかけ（来週の予定・写真以外・上司へのメモ）。入力の途中で保存待ちのものがあれば、そちらが最新
function draftOf(site) {
  const src = pendingSiteSave && pendingSiteSave.id === site.id ? pendingSiteSave : site;
  return src.reportDraft || {};
}

// 今週の報告に並べる工程：今週の写真がある工程 ＋ 「工程を追加」で入れた工程
function weekProcessIds(site, cands) {
  return [...new Set([...(site.processes || []), ...cands.map((p) => p.processId)])].filter(Boolean).sort((a, b) => processOf(a).no - processOf(b).no);
}

async function renderReport() {
  const gen = ++renderGen.report;
  const site = await refreshSites();
  const all = site ? await getSitePhotos(site.id) : [];
  const reports = site ? (await dbGetAll("reports", "siteId", site.id)).sort((a, b) => (a.end < b.end ? 1 : -1)) : [];
  if (gen !== renderGen.report) return;
  releaseUrls("report");
  const body = $("reportBody");
  body.innerHTML = "";
  if (!site) {
    body.innerHTML = '<div class="emptyState"><div class="emptyTitle">担当現場を登録しましょう</div><div class="emptyText">上の「今の現場」から現場を登録すると、今週の報告写真を入れられます。</div></div>';
    return;
  }
  const allCands = unreported(all); // まだ報告していない写真（全部の週）
  const weekOpts = sendWeekOptions(site, reports, allCands);
  const selMon = chosenWeek(site, reports, allCands);
  const wk = reportWeek(site, reports, todayKey(), selMon);
  // 一覧・②・送る写真は、選んだ週の写真だけ。選んだ週より前の写真は畳んで下に、あとの写真は数だけ
  const cands = allCands.filter((p) => photoWeek(p) === selMon);
  const olderPhotos = allCands.filter((p) => photoWeek(p) < selMon);
  const laterCount = allCands.filter((p) => photoWeek(p) > selMon).length;
  const bar = document.createElement("div");
  bar.className = "periodBar withArt";
  bar.innerHTML = reportWeekHtml(wk);
  body.appendChild(bar);

  const flowHead = (no, title, tag, tagCls) =>
    `<div class="flowHead"><span class="flowNo">${no}</span><span class="flowTitle">${title}</span>${tag ? `<span class="reqTag ${tagCls}">${tag}</span>` : ""}</div>`;

  /* 今週の工程の選び方：reportSel.pid が null＝まだ選んでいない、""＝「未振り分け」、"pXX"＝その工程 */
  if (!reportSel || reportSel.siteId !== site.id) reportSel = { siteId: site.id, pid: null, extra: new Set() };
  const sel = reportSel;
  // 並べる工程：今週の写真がある工程・「工程を追加」で入れた工程・前回の工程・項目ページから来た工程
  const chipIds = () => {
    const last = getSetting(lastProcKey());
    return [...new Set([...weekProcessIds(site, cands), ...(PROCESS_MAP[last] ? [last] : []), ...sel.extra])].sort((a, b) => processOf(a).no - processOf(b).no);
  };
  const ensureSel = () => {
    // 最初に選ばれているのは「未振り分け」（写真を先に入れて、あとで振り分ける形が基本）。選んでいた工程が無くなった時も未振り分けに戻す
    if (sel.pid && chipIds().includes(sel.pid)) return;
    sel.pid = UNSORTED;
  };
  const sortList = () => cands.filter((p) => !isRecordPhoto(p)).sort((a, b) => (a.takenAt < b.takenAt ? -1 : a.takenAt > b.takenAt ? 1 : a.id < b.id ? -1 : 1));
  const countIn = (pid) => sortList().filter((p) => (p.processId || "") === pid).length;

  /* ① 写真を入れる【必須】：撮る・取り込む（工程を選ばなくても押せる。選んでいなければ未振り分け）→ 工程のボタンを選んで写真を押して振り分け */
  const s1 = document.createElement("section");
  s1.className = "card reportFlowCard";
  s1.id = "reportSortCard";
  s1.innerHTML =
    flowHead(1, "写真を入れる", "必須", "must") +
    `<div class="psHint">「撮る」「取り込む」で写真を入れます。先に工程を選ばなくても大丈夫です（選んでいない時は「未振り分け」に入ります）。あとで下の一覧から、工程のボタンを選んで写真を押すと振り分けられます。写真だけで報告になります（②③は書かなくても送れます）。</div>` +
    `<div id="weekNote" class="psHint weekNote" hidden></div>` +
    `<div class="btnRow"><button id="reportShootBtn" class="btn btnPrimary btnLarge" type="button">${icon(ICONS.camera, 20)}撮る</button>` +
    `<button id="reportImportBtn" class="btn btnSecondary btnLarge" type="button">${icon(ICONS.photo, 20)}取り込む</button></div>` +
    `<div id="procAddSlot"></div>` +
    `<details class="foldBox memoFold" id="reportMemoFold" data-fold="reportMemo"><summary class="foldTitle">${icon(ICONS.camSmall, 20)}撮影メモ<span class="foldMark">${icon(ICONS.chevron, 16)}</span></summary><div id="procGuide"></div></details>` +
    `<div id="procItemSlot"></div>` +
    `<div class="flowStat" id="reportPhotoStat"></div>` +
    `<div id="sortHint" class="psHint" hidden>写真を押すと、選んでいる工程（または「未振り分け」）に振り分けます。右上の虫めがねで拡大できます。</div>` +
    `<div class="sortWrap"><div class="procChips" id="procChips" role="group" aria-label="工程"></div><div class="sortGrid" id="sortGrid"></div></div>` +
    `<div id="olderWeeks"></div>`;
  s1.querySelector("#procAddSlot").appendChild(sheetButton("＋ 工程を追加", "btnDashed", addReportProcess));
  s1.querySelector(".btnDashed").id = "procAddBtn";
  const procChips = s1.querySelector("#procChips");
  const guideEl = s1.querySelector("#procGuide");
  const itemSlot = s1.querySelector("#procItemSlot");
  const memoFold = s1.querySelector("#reportMemoFold");
  memoFold.open = foldOpen("reportMemo", false); // 撮影メモは畳んでおく（開閉は次も覚える）
  memoFold.addEventListener("toggle", () => setFold("reportMemo", memoFold.open));
  const shootBtn = s1.querySelector("#reportShootBtn");
  const importBtn = s1.querySelector("#reportImportBtn");
  const statEl = s1.querySelector("#reportPhotoStat");
  const gridEl = s1.querySelector("#sortGrid");
  shootBtn.addEventListener("click", () => {
    ensureSel();
    if (sel.pid) setSetting(lastProcKey(), sel.pid);
    startCamera(sel.pid); // 「未振り分け」を選んでいる時は、工程なしで撮る
  });
  importBtn.addEventListener("click", () => {
    ensureSel();
    libraryPid = sel.pid;
    $("libraryInput").click();
  });
  body.appendChild(s1);
  // 選んでいる週が今週でない時は、一覧が「その週の写真だけ」であることを知らせる
  const weekNote = s1.querySelector("#weekNote");
  if (selMon !== weekMon(todayKey())) {
    weekNote.hidden = false;
    weekNote.innerHTML = `${esc(wk.word)}（${weekRangeText(selMon)}）の報告として送る写真だけを出しています。<button class="miniLink" type="button">送る週を変える</button>`;
    weekNote.querySelector(".miniLink").addEventListener("click", () => {
      const t = $("weekPick");
      if (t) t.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  const drawGuide = () => {
    guideEl.innerHTML = "";
    itemSlot.innerHTML = "";
    if (sel.pid) {
      const p = processOf(sel.pid);
      const g = document.createElement("div");
      g.className = "memoCard intakeGuide compactGuide";
      g.innerHTML =
        `<div class="memoHead">${icon(ICONS.camSmall, 22)}${esc(shortProcessName(p))}の撮影メモ</div>` +
        `<ul class="memoList">${reportGuideList(p).map((x) => `<li>${icon(ICONS.check, 16, 2.6)}<span>${esc(x)}</span></li>`).join("")}</ul>` +
        `<div class="memoNote">${icon(ICONS.alert, 22)}<span>${esc(reportNote)}</span></div>`;
      guideEl.appendChild(g);
      const item = reportItemFor(sel.pid);
      if (item) {
        const l = document.createElement("div");
        l.className = "procHeroItem";
        l.innerHTML = `項目「${esc(item.name)}」の写真として残します<button class="miniLink" type="button">外す</button>`;
        l.querySelector(".miniLink").addEventListener("click", () => {
          reportItemId = null;
          drawGuide();
        });
        itemSlot.appendChild(l);
      }
    } else {
      guideEl.innerHTML =
        '<div class="psHint">工程を選ばずに入れた写真は「未振り分け」になり、下の一覧に出ます。工程のボタンを選んでから写真を押すと、その工程に振り分けられます。送る前に、全部振り分けてください。</div>' +
        `<div class="memoNote">${icon(ICONS.alert, 22)}<span>${esc(reportNote)}</span></div>`;
    }
  };
  const drawChips = () => {
    const ids = chipIds();
    ensureSel();
    procChips.innerHTML = "";
    const mk = (pid, html, cls) => {
      const on = sel.pid === pid;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "procChip" + cls + (on ? " active" : "");
      b.dataset.pid = pid;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.innerHTML = html;
      b.addEventListener("click", () => {
        sel.pid = pid;
        drawChips();
      });
      procChips.appendChild(b);
    };
    ids.forEach((pid) => {
      const p = processOf(pid);
      const n = countIn(pid);
      mk(pid, `<span class="processNo">${p.no}</span>${esc(shortProcessName(p))}${n ? `<span class="chipCount">${n}</span>` : ""}`, "");
    });
    // 「未振り分け」は最後に、いつも出す（最初に選ばれているのもこれ）
    const n = countIn(UNSORTED);
    mk(UNSORTED, `未振り分け${n ? `<span class="chipCount">${n}</span>` : ""}`, " unsorted");
    drawGuide();
  };

  // 振り分け：今週入れた写真を全部並べる。押すと、選んでいる工程に入る（「未振り分け」を選んでいれば未振り分けに戻る）
  const paintCell = (cell, ph) => {
    cell.querySelector(".sortTag").textContent = ph.processId ? processOf(ph.processId).short : "未振り分け";
    cell.classList.toggle("unsorted", !ph.processId);
  };
  const assign = async (ph, cell) => {
    const pid = sel.pid || UNSORTED;
    if ((ph.processId || "") === pid) return;
    ph.processId = pid;
    retagFields(ph, pid);
    paintCell(cell, ph); // 先に見た目を変える（続けて押しても追いつくように）
    updateCounts();
    // ②で一言を打っている途中は②を作り直さない（キーボードが閉じるため）。②の写真の並びは次に開いた時にそろう
    const typing = document.activeElement && procsEl.contains(document.activeElement) && /^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName);
    if (!typing) drawProcs();
    await dbPut("photos", ph);
  };
  const drawSort = () => {
    releaseUrls("reportSort");
    gridEl.innerHTML = "";
    const list = sortList();
    gridEl.hidden = !list.length;
    s1.querySelector("#sortHint").hidden = !list.length;
    list.forEach((ph) => {
      const cell = document.createElement("div");
      cell.className = "sortCell";
      cell.dataset.id = ph.id;
      cell.innerHTML =
        `<button type="button" class="sortPhoto" aria-label="この写真を、選んでいる工程に振り分ける"><img src="${blobUrl("reportSort", ph.thumb)}" alt=""><span class="sortTag"></span></button>` +
        `<button type="button" class="sortZoom" aria-label="写真を拡大">${icon(ICONS.search, 20, 2.4)}</button>`;
      paintCell(cell, ph);
      cell.querySelector(".sortPhoto").addEventListener("click", () => assign(ph, cell));
      cell.querySelector(".sortZoom").addEventListener("click", () => openPhotoViewer(ph.blob, photoActions(ph, renderReport)));
      gridEl.appendChild(cell);
    });
  };

  // 選んだ週より前の未報告の写真：畳んで一覧の下に。週ごとに「この週の報告に入れる」「その週を選ぶ」
  const olderEl = s1.querySelector("#olderWeeks");
  const drawOlder = () => {
    releaseUrls("reportOlder");
    olderEl.innerHTML = "";
    if (olderPhotos.length) {
      const det = document.createElement("details");
      det.className = "foldBox olderFold";
      det.id = "olderFold";
      det.dataset.fold = "olderWeeks";
      det.open = foldOpen("olderWeeks", false);
      det.addEventListener("toggle", () => setFold("olderWeeks", det.open));
      det.innerHTML = `<summary class="foldTitle">前の週の写真（${olderPhotos.length}枚）<span class="foldMark">${icon(ICONS.chevron, 16)}</span></summary>`;
      const hint = document.createElement("div");
      hint.className = "psHint";
      hint.textContent = `${wk.word}の報告には入っていません。「この週の報告に入れる」で、その写真を今選んでいる週（${weekRangeText(selMon)}）の報告に含められます。`;
      det.appendChild(hint);
      const byWeek = new Map();
      olderPhotos.forEach((p) => byWeek.set(photoWeek(p), [...(byWeek.get(photoWeek(p)) || []), p]));
      [...byWeek.keys()].sort().reverse().forEach((mon) => {
        const list = byWeek.get(mon).sort((a, b) => (a.takenAt < b.takenAt ? -1 : 1));
        const grp = document.createElement("div");
        grp.className = "olderGroup";
        grp.dataset.week = mon;
        grp.innerHTML = `<div class="olderHead"><b>${weekRangeText(mon)}</b><span class="mutedText">${weekWord(mon)}・${list.length}枚</span></div><div class="olderThumbs"></div><div class="btnRow olderBtns"></div>`;
        const thumbs = grp.querySelector(".olderThumbs");
        list.forEach((ph) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "olderThumb";
          b.setAttribute("aria-label", "写真を拡大");
          b.innerHTML = `<img src="${blobUrl("reportOlder", ph.thumb)}" alt="">`;
          b.addEventListener("click", () => openPhotoViewer(ph.blob, photoActions(ph, renderReport)));
          thumbs.appendChild(b);
        });
        const btns = grp.querySelector(".olderBtns");
        const incl = sheetButton("この週の報告に入れる", "btnSecondary", async () => {
          list.forEach((ph) => {
            ph.sendWeek = selMon; // 印を残す（選んだ週の報告に含める）
            ph.sendPick = true; // 入れた写真は最初から送る
          });
          await dbPutMany("photos", list);
          toast(`${list.length}枚を${wk.word}の報告に入れました`);
          renderReport();
        });
        incl.dataset.act = "include";
        const pick = sheetButton("その週を選ぶ", "btnOutline", () => {
          setChosenWeek(site.id, mon);
          renderReport();
          window.scrollTo(0, 0);
        });
        pick.dataset.act = "pick";
        btns.append(incl, pick);
        det.appendChild(grp);
      });
      olderEl.appendChild(det);
    }
    if (laterCount) {
      const l = document.createElement("div");
      l.className = "psHint laterNote";
      l.textContent = `あとの週の写真（${laterCount}枚）：送る週を切り替えると出ます。`;
      olderEl.appendChild(l);
    }
  };

  /* ② 工程ごとの様子【任意】 */
  const s2 =document.createElement("section");
  s2.className = "card reportFlowCard";
  s2.innerHTML =
    flowHead(2, "工程ごとの様子", "任意", "opt") +
    `<div class="psHint">書いておくと、お客様への報告メールにそのまま使えます。</div>` +
    `<div class="psHint">①で振り分けた写真が、工程ごとに並びます。写真は最初から全部送ります。送らない写真だけ、押して外してください（もう一度押すと送ります）。</div>` +
    `<div id="reportProcs" class="reportProcs"></div>`;
  body.appendChild(s2);
  const procsEl = s2.querySelector("#reportProcs");
  let statEls = [];
  const updateCounts = () => {
    const rep = sortList();
    const un = countIn(UNSORTED);
    const picks = cands.filter((p) => p.sendPick).length;
    statEl.innerHTML = rep.length
      ? `入れた写真 <b>${rep.length}</b> 枚・` + (un ? `<span class="unsortedNum">未振り分け <b>${un}</b> 枚</span>` : "すべて振り分け済み") + `・送る <b>${picks}</b> 枚`
      : "まだ写真がありません。「撮る」か「取り込む」から入れてください。写真が無い週は、工程の様子か来週の予定を書けば、写真なしでも送れます。";
    statEls.forEach(({ pid, el }) => {
      const inP = cands.filter((p) => p.processId === pid);
      el.innerHTML = `${icon(ICONS.camSmall, 16)}写真 <b>${inP.length}</b> 枚・送る <b>${inP.filter((p) => p.sendPick).length}</b> 枚`;
    });
    const warn = $("reportUnsortedWarn");
    if (warn) {
      warn.hidden = !un;
      warn.textContent = un ? `まだ振り分けていない写真が${un}枚あります。①で工程を選んでから送ってください` : "";
    }
    const btn = $("reportSendBtn");
    if (btn) btn.textContent = picks ? `${picks} 枚を送る` : "写真なしで送る"; // 写真が無い週も、工程の様子か来週の予定を書けば送れる
    drawChips();
  };
  const drawProcs = () => {
    releaseUrls("reportProcs");
    procsEl.innerHTML = "";
    statEls = [];
    const pids = weekProcessIds(site, cands);
    if (!pids.length) {
      const h = document.createElement("div");
      h.className = "hint";
      h.textContent = "写真を振り分けると、工程ごとにここに並びます。写真が無い工程の様子を書きたい時は、①の「＋ 工程を追加」から選べます。";
      procsEl.appendChild(h);
    }
    pids.forEach((pid) => {
      const p = processOf(pid);
      const inProc = cands.filter((ph) => ph.processId === pid).sort((a, b) => (a.takenAt < b.takenAt ? 1 : -1));
      const blk = document.createElement("div");
      blk.className = "flowProc";
      blk.dataset.pid = pid;
      blk.innerHTML =
        `<div class="flowProcHead"><span class="processName"><span class="processNo">${p.no}</span>${esc(shortProcessName(p))}</span>` +
        `<button class="iconBtn removeProcessBtn" type="button" aria-label="メニュー">${icon(ICONS.dotsV, 20)}</button></div>` +
        `<div class="procStat"></div>`;
      statEls.push({ pid, el: blk.querySelector(".procStat") });
      blk.querySelector(".removeProcessBtn").addEventListener("click", () =>
        openSheet(p.name, (sb, close) => {
          sb.appendChild(
            sheetButton("今回の工程から外す", "btnDanger", () => {
              close();
              removeProcess(pid, inProc.length);
            })
          );
          sb.appendChild(sheetButton("キャンセル", "btnSecondary", close));
        })
      );
      if (inProc.length) {
        const grid = document.createElement("div");
        grid.className = "photoGrid captioned reportGrid"; // 送る・送らないは写真の薄さと札で見せるので、右上の選択の四角は出さない
        inProc.forEach((ph) => {
          const card = photoCard(ph, {
            bucket: "reportProcs",
            compact: true,
            custToggle: true,
            actions: (x) => photoActions(x, renderReport),
            onTap: async (x, cell) => {
              x.sendPick = !x.sendPick;
              cell.classList.toggle("unsent", !x.sendPick);
              updateCounts();
              await dbPut("photos", x);
            },
          });
          card.classList.toggle("unsent", !ph.sendPick);
          grid.appendChild(card);
        });
        blk.appendChild(grid);
      }
      const note = procNoteOf(site, pid);
      const seg = document.createElement("div");
      seg.className = "segRow";
      seg.innerHTML = PROC_STATUS.map(([k, l]) => `<button class="segBtn${note.status === k ? " active" : ""}" data-st="${k}" type="button">${l}</button>`).join("");
      seg.querySelectorAll(".segBtn").forEach((b) =>
        b.addEventListener("click", () => {
          const st = procNoteOf(site, pid).status === b.dataset.st ? "" : b.dataset.st; // もう一度押すと外す
          saveProcNote(site, pid, { status: st }, true);
          seg.querySelectorAll(".segBtn").forEach((x) => x.classList.toggle("active", x.dataset.st === st));
        })
      );
      blk.appendChild(seg);
      const txt = document.createElement("textarea");
      txt.className = "sheetTextarea psText";
      txt.rows = 2;
      txt.maxLength = 400;
      txt.setAttribute("aria-label", `${shortProcessName(p)}の一言`);
      txt.placeholder = "一言（例：土間配筋 JIO検査 10/7 合格）";
      txt.value = note.text || "";
      txt.addEventListener("input", () => saveProcNote(site, pid, { text: txt.value }));
      txt.addEventListener("change", () => saveProcNote(site, pid, { text: txt.value }, true));
      blk.appendChild(txt);
      procsEl.appendChild(blk);
    });
    if (pids.length) {
      const hint = document.createElement("div");
      hint.className = "psHint";
      hint.textContent = "一言は「何を・いつ・どうなった」を1行に1つ。来週以降に残りの作業がある工程は「一部完了」にします。写真の「︙」で、拡大・工程の変更・削除ができます。";
      procsEl.appendChild(hint);
    }
    statEls.forEach(({ pid, el }) => {
      const inP = cands.filter((p) => p.processId === pid);
      el.innerHTML = `${icon(ICONS.camSmall, 16)}写真 <b>${inP.length}</b> 枚・送る <b>${inP.filter((p) => p.sendPick).length}</b> 枚`;
    });
  };

  /* ③ 送る */
  const draft = draftOf(site);
  const s3 = document.createElement("section");
  s3.className = "card reportFlowCard";
  s3.innerHTML = flowHead(3, "送る", "", "");
  const field = (id, key, labelHtml, rows, hintText) => {
    const wrap = document.createElement("div");
    wrap.className = "flowField";
    const l = document.createElement("label");
    l.className = "fieldLabel flowLabel";
    l.htmlFor = id;
    l.innerHTML = labelHtml;
    const t = document.createElement("textarea");
    t.id = id;
    t.className = "sheetTextarea";
    t.rows = rows;
    t.value = draft[key] || "";
    const save = (now) => {
      site.reportDraft = { ...(site.reportDraft || {}), [key]: t.value };
      saveSiteSoon(site, now);
    };
    t.addEventListener("input", () => save(false));
    t.addEventListener("change", () => save(true));
    wrap.append(l, t);
    if (hintText) {
      const h = document.createElement("div");
      h.className = "psHint";
      h.textContent = hintText;
      wrap.appendChild(h);
    }
    return wrap;
  };
  // 送る週：未報告の週（や、今週より前の未報告の写真）がある時だけ出す。無ければ今までどおり何も出さない
  if (weekOpts.length > 1) {
    const pickBox = document.createElement("div");
    pickBox.className = "flowField weekPick";
    pickBox.id = "weekPick";
    pickBox.innerHTML = `<div class="fieldLabel flowLabel">どの週の報告として送りますか</div><div class="weekOpts" role="group" aria-label="送る週"></div><div class="psHint">未報告の週だけ並んでいます。選んだ週の写真だけが①②に出て、送る報告もその週のものとして記録されます。</div>`;
    const optsEl = pickBox.querySelector(".weekOpts");
    weekOpts.forEach((m) => {
      const n = allCands.filter((p) => photoWeek(p) === m).length;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "weekOpt" + (m === selMon ? " active" : "");
      b.dataset.week = m;
      b.setAttribute("aria-pressed", m === selMon ? "true" : "false");
      b.innerHTML = `<b>${weekWord(m)}</b><span>${weekRangeText(m)}</span><small>${n ? `写真${n}枚` : "写真なし"}</small>`;
      b.addEventListener("click", () => {
        if (m === selMon) return;
        setChosenWeek(site.id, m);
        renderReport();
      });
      optsEl.appendChild(b);
    });
    s3.appendChild(pickBox);
  }
  s3.appendChild(field("draftNext","next", `来週の予定・お客様への連絡<span class="reqTag opt">任意</span>`, 3, "お客様への報告メールの「来週の予定」になります。例：10/8 塗り壁の材料が納品。来週は設備の試運転"));
  const more = document.createElement("div");
  more.className = "flowMore";
  more.hidden = !(draft.doneOther || draft.memo);
  more.appendChild(field("draftDoneOther", "doneOther", `写真以外で今週やったこと<span class="reqTag opt">任意</span>`, 2, "お客様への報告メールに使います。例：ガスボンベ・灯油タンクの設置が完了"));
  more.appendChild(field("draftMemo", "memo", `上司へのメモ<span class="reqTag opt">任意</span>`, 2, "お客様には使いません。上司だけが読みます。気づいたこと・相談など"));
  const moreBtn = sheetButton("＋ 書き足す（写真以外にやったこと・上司へのメモ）", "btnDashed", () => {
    more.hidden = false;
    moreBtn.hidden = true;
  });
  moreBtn.id = "reportMoreBtn";
  moreBtn.hidden = !more.hidden;
  s3.appendChild(moreBtn);
  s3.appendChild(more);
  const unsortedWarn = document.createElement("div");
  unsortedWarn.id = "reportUnsortedWarn";
  unsortedWarn.className = "warnText";
  unsortedWarn.hidden = true;
  s3.appendChild(unsortedWarn);
  const send = document.createElement("button");
  send.id = "reportSendBtn";
  send.type = "button";
  send.className = "btn btnPrimary btnLarge";
  send.addEventListener("click", sendToBox);
  s3.appendChild(send);
  const subs = document.createElement("div");
  subs.className = "flowSubBtns";
  const skip = document.createElement("button");
  skip.type = "button";
  skip.id = "reportSkipBtn";
  skip.className = "btn btnOutline flowSubBtn";
  skip.textContent = `${wk.word}は報告なし`;
  skip.addEventListener("click", reportSkipWeek);
  const other = document.createElement("button");
  other.type = "button";
  other.id = "reportOtherBtn";
  other.className = "btn btnOutline flowSubBtn";
  other.textContent = wk.state === "done" ? "報告済みの記録を見る・取り消す" : "ほかの記録のしかた";
  other.addEventListener("click", chooseReportedKind);
  subs.append(skip, other);
  s3.appendChild(subs);
  body.appendChild(s3);
  drawSort();
  drawOlder();
  drawProcs();
  updateCounts();

  if (reports.length) {
    const past = document.createElement("div");
    past.className = "pastReports";
    past.innerHTML = '<div class="sectionLabel">過去の報告</div>';
    reports.forEach((r) => {
      const n = all.filter((ph) => ph.reportId === r.id).length;
      const row = document.createElement("button");
      row.className = "pastReportRow";
      const kindLabel = r.kind === "external" ? "アプリ外で報告" : r.kind === "skip" ? `報告なし${r.memo ? "（" + esc(r.memo) + "）" : ""}` : "";
      row.innerHTML = `<span>${fmtDate(r.start)}〜${fmtDate(r.end)}</span><span class="mutedText">${kindLabel ? `<span class="kindTag">${kindLabel}</span>` : ""}${n ? n + "枚" : kindLabel ? "" : r.textOnly ? "写真なし" : "写真削除済み"}</span>`;
      // アプリ外・報告なしで写真の無い記録は、押すと取り消せる
      row.addEventListener("click", () => (r.kind && !n ? cancelWeekOther(r) : openReportPast(r.id)));
      past.appendChild(row);
    });
    body.appendChild(past);
  }
}

// 「今週は報告なし」（旧「報告済みにする」→「今週は報告なし」と同じ記録）。済んでいる週は、何で済んだかと取り消しを見せる
async function reportSkipWeek() {
  const site = currentSite();
  if (!site) return;
  const reps = await dbGetAll("reports", "siteId", site.id);
  const allC = unreported(await getSitePhotos(site.id));
  const mon = chosenWeek(site, reps, allC);
  if (reportWeek(site, reps, todayKey(), mon).state === "done") return chooseReportedKind();
  markWeekOther(site, { mon, sat: addDays(mon, 5) }, "skip", allC.filter((p) => photoWeek(p) === mon));
}


async function removeProcess(pid, count) {
  const p = processOf(pid);
  const msg = count
    ? `「${p.name}」を今回の工程から外しますか？\n撮影済みの${count}枚は消えず、写真が残っている間は一覧に表示されます。`
    : `「${p.name}」を今回の工程から外しますか？`;
  if (!confirm(msg)) return;
  const site = currentSite();
  site.processes = site.processes.filter((id) => id !== pid);
  await dbPut("sites", site);
  if (getSetting(lastProcKey()) === pid) setSetting(lastProcKey(), ""); // 前回の工程として並び続けないように
  if (reportSel) reportSel.extra.delete(pid);
  renderReport();
}

/* ---------- 報告：工程ごとの今週の様子（お客様への報告メールの材料） ----------
   site.procNotes = { [工程id]: { status: "done"|"partial"|"doing"|"", text } }。報告済みにすると報告の記録へ移して空にする */
const PROC_STATUS = [
  ["done", "完了"],
  ["partial", "一部完了"],
  ["doing", "作業中"],
];
const procStatusLabel = (s) => (PROC_STATUS.find((x) => x[0] === s) || [])[1] || "";
function procNoteOf(site, pid) {
  return (site && site.procNotes && site.procNotes[pid]) || { status: "", text: "" };
}
let procNoteTimer = null;
function saveProcNote(site, pid, patch, now = false) {
  site.procNotes = site.procNotes || {};
  site.procNotes[pid] = { ...procNoteOf(site, pid), ...patch };
  saveSiteSoon(site, now);
}
// 打っている間は少し待ってからまとめて保存。入力欄を離れた時・ボタンを押した時はすぐ保存（戻る直後の再読込で消えないように）。
// 手元の site は古くなっていることがある（宿題の取り込みなどで現場が書き換わり、一覧が読み直される）ので、
// 丸ごと保存せず、DB の最新に procNotes・reportDraft だけを書き戻す（宿題などを消さないように）
let pendingSiteSave = null;
const draftHolders = new Map(); // 現場id → 最後に書いた site（保存の途中でも、報告済みにする時に最新の書きかけを拾うため）
function saveSiteSoon(site, now) {
  draftHolders.set(site.id, site);
  clearTimeout(procNoteTimer);
  if (pendingSiteSave && pendingSiteSave !== site) flushSiteDraft(pendingSiteSave); // 別の現場の書きかけは先に保存
  pendingSiteSave = site;
  if (now) flushSiteDraft(site);
  else procNoteTimer = setTimeout(() => flushSiteDraft(site), 400);
}
async function flushSiteDraft(site) {
  if (pendingSiteSave === site) {
    clearTimeout(procNoteTimer);
    pendingSiteSave = null;
  }
  const apply = (x) => {
    if (site.procNotes) x.procNotes = site.procNotes;
    else delete x.procNotes;
    if (site.reportDraft) x.reportDraft = site.reportDraft;
    else delete x.reportDraft;
  };
  const fresh = await dbGet("sites", site.id);
  if (!fresh) return;
  apply(fresh);
  await dbPut("sites", fresh);
  const cached = activeSitesCache.find((x) => x.id === site.id);
  if (cached && cached !== site) apply(cached);
}
// 報告済み・アプリ外で報告・報告なしにした時：その週の材料を報告の記録へ移して、現場からは消す（取り消すと戻す）
function moveDraftToReport(site, report) {
  if (pendingSiteSave && pendingSiteSave.id === site.id) {
    clearTimeout(procNoteTimer); // 書きかけの保存が後から走って、消した材料を戻さないように
    pendingSiteSave = null;
  }
  const held = draftHolders.get(site.id);
  draftHolders.delete(site.id);
  if (held && held !== site) {
    site.procNotes = held.procNotes;
    site.reportDraft = held.reportDraft;
    delete held.procNotes; // 途中の保存がこのあと書き戻しても、空として書くように
    delete held.reportDraft;
  }
  if (site.procNotes && Object.keys(site.procNotes).length) report.procNotes = site.procNotes;
  if (site.reportDraft) report.reportDraft = site.reportDraft;
  delete site.procNotes;
  delete site.reportDraft;
}
function restoreDraftFromReport(site, r) {
  if (r.procNotes) site.procNotes = r.procNotes;
  if (r.reportDraft) site.reportDraft = r.reportDraft;
}
/* ---------- 報告：写真を入れる（撮る・取り込む） ---------- */
// 報告タブの①の中で完結する：「撮る」「取り込む」（工程を選んでいればその工程、選んでいなければ未振り分け）でまとめて入れる。入れた写真は①の一覧で押して振り分け直せる。
// 項目ページから開いた時は itemId を覚え、ここで撮った・取り込んだ報告写真にその項目を記録する（メールの材料で、写真がどの項目の場面か分かるように）
const LAST_PROC_KEY = "genba-photo-last-proc"; // 前回、写真を入れた工程
// 前回の工程は現場ごとに覚える（別の現場に切り替えた時に、前の現場の工程が選ばれないように）
function lastProcKey() {
  return `${LAST_PROC_KEY}:${currentSiteId || ""}`;
}
let reportItemId = null;
function reportItemFor(pid) {
  const it = reportItemId && manualMeta && manualMeta.items.find((x) => x.id === reportItemId);
  return it && it.cat === pid ? it : null; // 別の工程に切り替えた時は記録しない
}
// 報告タブで選んでいる工程。pid：null＝まだ選んでいない／""＝未振り分け／"pXX"＝その工程。extra：項目ページなどから来て、チップに足した工程
let reportSel = null;
let libraryPid = null; // 「取り込む」を押した時に選んでいた工程（写真を選び終わったあとに使う）

// v127（入れた写真は最初から送る）の前に入れて、まだ送っていない報告写真のうち、先週以降に撮ったものを「送る」にする（1回だけ）。
// それより古い写真は、前のやり方で送らないと決めたものかもしれないので、そのまま
async function migrateSendPicks() {
  const FLAG = "genba-photo-sendpick-v127";
  if (getSetting(FLAG)) return;
  const from = addDays(weekMon(todayKey()), -7);
  const list = (await dbGetAll("photos")).filter((p) => !p.reportId && !isRecordPhoto(p) && p.sendPick === undefined && (p.dateKey || "") >= from);
  list.forEach((p) => (p.sendPick = true));
  if (list.length) await dbPutMany("photos", list);
  setSetting(FLAG, "1");
}

// 項目ページの「報告写真」から。報告タブを開いて、その工程を選んだ状態にする（撮る・取り込むは報告タブの①で）。opts: { pid, itemId }
async function openIntake(opts = {}) {
  const site = await refreshSites();
  if (!site) {
    toast("先に「今の現場」を登録してください");
    openSiteSwitcher();
    return;
  }
  reportItemId = opts.itemId || null;
  if (!reportSel || reportSel.siteId !== site.id) reportSel = { siteId: site.id, pid: null, extra: new Set() };
  if (opts.pid) {
    reportSel.extra.add(opts.pid);
    reportSel.pid = opts.pid;
  }
  goReport();
}

// ①の「＋ 工程を追加」：全工程から選んで、今週の工程に足す（選んだ工程が選択中になる）
function addReportProcess() {
  if (!currentSite()) return;
  pickProcessSheet("今週の工程を追加", async (pid) => {
    const site = currentSite();
    if (!site) return;
    const fresh = (await dbGet("sites", site.id)) || site;
    if (!(fresh.processes || []).includes(pid)) {
      fresh.processes = PROCESSES.filter((p) => p.id === pid || (fresh.processes || []).includes(p.id)).map((p) => p.id);
      await dbPut("sites", fresh);
    }
    if (reportSel && reportSel.siteId === site.id) reportSel.pid = pid;
    await renderReport();
  });
}

// 選んだ写真を、選んだ工程（""＝未振り分け）に入れる（入れた写真は最初から「送る」）
async function importReportPhotos(files, pid) {
  if (!files.length || pid === null || !currentSiteId) return;
  if (pid) setSetting(lastProcKey(), pid);
  let ok = 0;
  let failed = 0;
  for (let i = 0; i < files.length; i++) {
    setProcessing(true, `取り込み中... ${i + 1} / ${files.length}`);
    try {
      const file = files[i];
      const taken = (await readExifDate(file)) || (file.lastModified ? new Date(file.lastModified) : new Date());
      const fromItem = reportItemFor(pid);
      const rec = await makePhotoRecord(file, currentSiteId, pid, taken, fromItem ? { itemId: fromItem.id } : {});
      await dbPut("photos", rec);
      ok++;
    } catch (e) {
      console.error(e);
      failed++;
    }
  }
  setProcessing(false);
  toast((pid ? `「${shortProcessName(processOf(pid))}」に` : "未振り分けで") + `${ok}枚入れました` + (failed ? `（${failed}枚は読み込めませんでした）` : ""));
  if (currentView === "reportView") renderReport();
}


/* ---------- 報告：過去の報告 ---------- */

async function openReportPast(id) {
  reportPastId = id;
  await renderReportPast();
  showView("reportPastView");
}

async function renderReportPast() {
  releaseUrls("reportPast");
  const site = currentSite();
  const r = await dbGet("reports", reportPastId);
  if (!site || !r) return goReport();
  $("reportPastTitle").textContent = `${fmtDate(r.start)}〜${fmtDate(r.end)}の報告`;
  const list = (await getSitePhotos(site.id)).filter((p) => p.reportId === r.id).sort((a, b) => processOf(a.processId).no - processOf(b.processId).no);
  pastPhotos = list;
  const grid = $("reportPastGrid");
  grid.innerHTML = "";
  list.forEach((ph) =>
    grid.appendChild(
      photoCell(ph, {
        bucket: "reportPast",
        showKind: true,
        actions: (x) => photoActions(x, renderReportPast),
        onTap: (x) => openPhotoViewer(x.blob, photoActions(x, renderReportPast)),
      })
    )
  );
  $("reportPastEmpty").hidden = list.length > 0;
  $("pastShareBtn").hidden = !list.length;
  $("pastCustShareBtn").hidden = !list.some(isCustomerPhoto);
  $("deleteReportPhotosBtn").hidden = !list.length;
  const latestRep = (await dbGetAll("reports", "siteId", site.id)).filter((x) => !x.kind).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
  $("undoReportBtn").hidden = (!list.length && !r.textOnly) || !!r.kind || !latestRep || latestRep.id !== r.id; // 写真なしで送った報告も取り消せる
}

async function deleteReportPhotos() {
  const site = currentSite();
  const list = (await getSitePhotos(site.id)).filter((p) => p.reportId === reportPastId);
  if (!list.length) return;
  const reportPhotos = list.filter((p) => !isRecordPhoto(p));
  const quality = list.filter(isRecordPhoto);
  const msg =
    `この報告の報告写真${reportPhotos.length}枚を削除します。必要な写真は先に「保存」で書き出してください。` +
    (quality.length ? `\n（報告に使った品質写真${quality.length}枚は、マニュアルの記録として残します）` : "") +
    "\n削除しますか？";
  if (!confirm(msg)) return;
  await dbDeleteMany("photos", reportPhotos.map((p) => p.id));
  quality.forEach((p) => {
    p.reportId = null;
    p.forReport = false;
    p.sendPick = false;
  });
  if (quality.length) await dbPutMany("photos", quality);
  toast("写真を削除しました");
  goReport();
}

/* ---------- Boxへ送信 ---------- */
// 走行距離アプリと同じく、共有シート→メール→Boxのアップロード用アドレス宛てに送る。
// 写真と一緒に「何の写真か」をまとめたJSONを添付し、後でAIとの対話の材料にする

const MAIL_WARN_BYTES = 15 * 1024 * 1024;

// 期間中に付けたチェックをまとめる（報告メールづくりと、後の品質管理の材料）
async function buildCheckSummary(siteId, start, end) {
  if (!manualMeta) return [];
  // 日付で区切ると、報告を送った日の後から付けたチェック・メモがどの報告にも入らなくなるので、
  // 前回「報告済み」にした時刻より後のものを入れる（まだ報告していない現場は期間の初日から）
  const since = (await dbGetAll("reports", "siteId", siteId))
    .map((r) => r.createdAt)
    .filter(Boolean)
    .sort()
    .pop();
  const inPeriod = (iso) => {
    if (!iso) return false;
    return since ? iso > since : toDateKey(new Date(iso)) >= start;
  };
  const recs = await dbGetAll("checks", "siteId", siteId);
  const recordPhotos = (await getSitePhotos(siteId)).filter(isRecordPhoto);
  const out = [];
  for (const rec of recs) {
    const it = manualMeta.items.find((x) => x.id === rec.itemId);
    if (!it) continue;
    const checked = Object.entries(rec.marks || {})
      .filter(([, m]) => inPeriod(m.at))
      .map(([key, m]) => {
        const [section] = key.split("|");
        const def = checkDefOf(it, key);
        return {
          id: def && def.id ? def.id : "",
          section: section === "prep" ? "事前準備" : section === "done" ? "工程済み" : "チェック",
          text: def ? def.text : key.split("|").slice(1).join("|"),
          at: m.at,
          by: m.by || "",
          photo_required: !!(def && def.photo === "要"),
          record_photo: recordPhotos.some((p) => p.itemId === it.id && p.checkKey === key),
        };
      })
      .sort((a, b) => (a.at < b.at ? -1 : 1));
    const na = rec.na && inPeriod(rec.naAt);
    const notes = (rec.notes || [])
      .filter((n) => inPeriod(n.at) || inPeriod(n.updatedAt))
      .map((n) => ({
        id: n.id,
        type: noteLabel(n),
        type_id: n.type,
        status: n.type === "question" ? n.status || "open" : n.type === "contact" ? (n.contact && n.contact.pending ? "waiting" : "resolved") : "",
        contact: n.type === "contact" && n.contact ? { who: n.contact.who, side: n.contact.side, via: n.contact.via, result: n.contact.result || "", pending: !!n.contact.pending, in_line: !!n.contact.inLine, photo_ids: n.contact.photoIds || [], resolved_at: n.contact.resolvedAt || "" } : null,
        resolved_at: n.resolvedAt || "",
        resolved_by: n.resolvedBy || "",
        updated_at: n.updatedAt || n.at,
        text: n.text,
        at: n.at,
        by: n.by || "",
        replies_mine: (n.replies || []).filter((r) => r.mine).map((r) => ({ id: r.id, text: r.text, at: r.at })),
      }));
    const naChecks = Object.entries(rec.naChecks || {})
      .filter(([, v]) => !v.off && inPeriod(v.at))
      .map(([key, v]) => {
        const def = checkDefOf(it, key);
        return { id: def && def.id ? def.id : "", text: def ? def.text : key.split("|").slice(1).join("|"), at: v.at, by: v.by || "" };
      });
    const live = ((it.text && it.text.checks) || []).filter((c) => !isNaCheck(rec, checkKey("checks", c)));
    const total = live.length;
    // この期間にチェックが全部そろった（最後のチェック・該当なしがこの期間）
    let completedAt = "";
    if (!rec.na && total && live.every((c) => rec.marks && rec.marks[checkKey("checks", c)])) {
      const last = [...live.map((c) => rec.marks[checkKey("checks", c)].at), ...naChecks.map((x) => x.at)].sort().pop();
      if (inPeriod(last)) completedAt = last;
    }
    const doneMark = noCheckItem(it) && !rec.na && rec.marks && rec.marks[ITEM_DONE_KEY];
    if (doneMark && inPeriod(doneMark.at)) completedAt = doneMark.at;
    if (!checked.length && !na && !notes.length && !naChecks.length) continue;
    out.push({
      item_id: it.id,
      item_no: it.no,
      item: it.name,
      process: processOf(it.cat).name,
      checks_total: total,
      checks_done: live.filter((c) => rec.marks && rec.marks[checkKey("checks", c)]).length,
      checks_na: ((it.text && it.text.checks) || []).length - total,
      not_applicable: !!rec.na,
      completed_at: completedAt,
      na_checks: naChecks,
      checked,
      notes,
    });
  }
  return out.sort((a, b) => allManualItems().findIndex((x) => x.name === a.item) - allManualItems().findIndex((x) => x.name === b.item));
}

async function sendToBox() {
  const site = currentSite();
  if (!site) return;
  if (pendingSiteSave) await flushSiteDraft(pendingSiteSave); // 報告タブで打っている途中の来週の予定・メモを、先に保存する
  const all = await getSitePhotos(site.id);
  const allReports = await dbGetAll("reports", "siteId", site.id);
  // 送る週：選んでいる週の写真（と「この週の報告に入れる」にした写真）だけを送る
  const selMon = chosenWeek(site, allReports, unreported(all));
  const cands = unreported(all).filter((p) => photoWeek(p) === selMon);
  const picks = cands.filter((p) => p.sendPick);
  // 工程を選んでいない（未振り分けの）報告写真が残っていたら送らない（Box の報告は工程ごとに並ぶため）
  const unsorted = cands.filter((p) => !isRecordPhoto(p) && !p.processId && p.sendPick !== false);
  if (unsorted.length) {
    alert(`まだ振り分けていない写真が${unsorted.length}枚あります。①で工程を選んでから送ってください`);
    return;
  }
  // 写真なしで送る（写真の用意が間に合わない週など）：工程の様子か、写真以外にやったこと・来週の予定のどれか1つは要る
  const textOnly = !picks.length;
  if (textOnly) {
    const d = site.reportDraft || {};
    const wrote = Object.values(site.procNotes || {}).some((v) => v && (v.status || (v.text || "").trim())) || (d.next || "").trim() || (d.doneOther || "").trim();
    if (!wrote) {
      toast("写真なしで送る時は、工程の様子（完了・作業中など）か来週の予定を、1つは書いてください");
      return;
    }
    if (!confirm("写真なしで送りますか？\n（工程の様子と来週の予定だけを報告として送ります）")) return;
  }
  const email = getBoxEmail();
  if (!email) {
    alert("設定で、Boxのアップロード用メールアドレスを登録してください。");
    return;
  }
  const entries = photoFiles(site, picks);
  if (!textOnly && !entries.length) {
    toast("送る写真が片付け済みのため、送れる写真がありません");
    return;
  }
  const wk = { mon: selMon, sat: addDays(selMon, 5) };
  // 期間：選んだ週の月〜土と、送る写真の撮影日のうち、早い方から遅い方まで（今日より先にはしない）
  const pickDates = picks.map((p) => p.dateKey).filter(Boolean).sort();
  const start = [wk.mon, pickDates[0]].filter(Boolean).sort()[0];
  let end = [wk.sat, pickDates[pickDates.length - 1]].filter(Boolean).sort().pop();
  if (end > todayKey()) end = todayKey();
  // iPhone は「送信する」を押した直後でないと共有画面を開かせないので、読み込みや保存はここで先に済ませる
  if (!site.draftReportId) {
    site.draftReportId = newId(); // 同じ期間を送り直しても同じ番号（見守りで二重に数えない）
    await dbPut("sites", site);
  }
  const otherWeeks = allReports.filter((r) => r.kind && r.week >= addDays(todayKey(), -70)).map((r) => ({ week: r.week, kind: r.kind, memo: r.memo || "", at: r.createdAt }));
  const procIds = new Set(cands.map((p) => p.processId).filter(Boolean));
  site.processes.forEach((id) => procIds.add(id));
  const processes = [...procIds]
    .map(processOf)
    .sort((a, b) => a.no - b.no)
    .map((p) => ({
      no: p.no,
      name: p.name,
      taken_count: cands.filter((ph) => ph.processId === p.id).length,
      selected_count: entries.filter((e) => e.photo.processId === p.id).length,
      status: procStatusLabel(procNoteOf(site, p.id).status), // 完了／一部完了／作業中（空＝未入力）
      note: (procNoteOf(site, p.id).text || "").trim(),
    }));
  const photoBytes = entries.reduce((s, e) => s + e.file.size, 0);
  const checkSummary = await buildCheckSummary(site.id, start, end);
  const checkCount = checkSummary.reduce((n, x) => n + x.checked.length, 0);
  // 6工程の進み具合（送信時点の累計。管理者側で現場ごとの進捗を出すため）
  if (site.id !== currentSiteId) await setCurrentSite(site.id);
  await loadSiteChecks();
  const progress = GROUPS.map((g, i) => {
    const pr = groupProgress(g, siteCheckRecs, siteRecordPhotos, { ownOnly: true });
    return { group: g.name, checks_done: pr.checksDone, checks_total: pr.checks, checks_na: pr.checksNa, photos_done: pr.photosDone, photos_total: pr.photos, before_start: i < (site.startGroup || 0) };
  });

  openSheet("Boxへ送信", (body, close) => {
    const box = document.createElement("div");
    box.className = "summaryBox";
    box.innerHTML =
      `現場：${esc(site.name)}<br>報告の週：${wk.mon === weekMon(todayKey()) ? "" : esc(weekWord(wk.mon)) + "　"}${weekRangeText(wk.mon)}<br>期間：${fmtDate(start)}〜${fmtDate(end)}<br>` +
      `工程：${esc(processes.map((p) => p.name).join(" / ") || "なし")}<br>` +
      `写真：${entries.length}枚（約${(photoBytes / 1024 / 1024).toFixed(1)}MB）<br>` +
      `チェック：${checkSummary.length}項目・${checkCount}件（期間中に付けたもの）`;
    body.appendChild(box);
    const thumbs = document.createElement("div");
    thumbs.className = "sendThumbs";
    releaseUrls("send");
    entries.forEach((e) => {
      const im = document.createElement("img");
      im.src = blobUrl("send", e.photo.thumb);
      im.alt = "";
      thumbs.appendChild(im);
    });
    body.appendChild(thumbs);
    const viaGas = !PC_SAVE && gasOn();
    const n = entries.length;
    const warnMsg = viaGas
      ? n + 1 > 300
        ? `写真が多すぎて一度に送れません（${n}枚・上限は299枚）。2回に分けて送ってください。`
        : n > 80
        ? `写真がとても多いです（${n}枚・送るのに${Math.ceil(n / 30)}分ほど）。送る写真を絞るか、Wi-Fi のある所で送ってください。`
        : n > 40
        ? `写真が多いので、送るのに${Math.ceil(n / 30)}分ほどかかります。Wi-Fi のある所で送るのがおすすめです。`
        : ""
      : !PC_SAVE && photoBytes > MAIL_WARN_BYTES
      ? "メールの容量上限を超えるおそれがあります。枚数を減らすか、2回に分けて送ってください。"
      : "";
    if (warnMsg) {
      const warn = document.createElement("div");
      warn.className = "warnText";
      warn.textContent = warnMsg;
      body.appendChild(warn);
    }
    // 工程の様子・来週の予定・上司へのメモは、報告タブに書いたものがそのまま送られる（ここでは確かめるだけ）
    const draft = draftOf(site);
    const filled = (k) => (draft[k] || "").trim();
    const noted = processes.filter((p) => p.status || p.note);
    const recap = document.createElement("div");
    recap.className = "mutedText";
    recap.textContent =
      `お客様への報告メールの材料：工程の様子 ${noted.length}工程／来週の予定 ${filled("next") ? "あり" : "なし"}／写真以外にやったこと ${filled("doneOther") ? "あり" : "なし"}。` +
      `上司へのメモ：${filled("memo") ? "あり" : "なし"}（お客様には使いません）。書き直す時は、いったん閉じて報告タブで直してください。`;
    body.appendChild(recap);
    const note = document.createElement("div");
    note.className = "mutedText";
    note.textContent = PC_SAVE
      ? "「保存する」を押すと、Box Drive の「社内報告」フォルダに報告と写真を直接保存します（初回だけフォルダを選びます）。Box Drive が同期すると上司に届きます。"
      : gasOn()
      ? "「送信する」を押すと、報告と写真をアプリから直接 Box の「社内報告」に送ります（メールは使いません）。送り終わるまで、アプリを開いたままにしてください。"
      : "「送信する」を押すと宛先アドレスをコピーして共有画面を開きます。メールを選び、宛先に貼り付けて送信してください。（設定で合言葉を入れると、メールを使わずに送れます）";
    body.appendChild(note);

    body.appendChild(
      sheetButton(PC_SAVE ? "社内報告フォルダに保存する" : "送信する", "btnPrimary btnLarge", async () => {
        const dr = draftOf(site);
        const payload = {
          kind: "genba-photo-report",
          report_id: site.draftReportId,
          schema: 9, // 2: checks、3: 番号と疑問の状態、4: progress・写真id・解決日時、5: kouji_no・members、6: start_group（記録を始めた工程）・progress[].before_start、7: processes[].status/note・customer（お客様への報告メールの材料。memo は上司向け）、8: photos[].customer（お客様への報告メールにも使う写真。false は上司だけ）、9: customer_name（お客様名＝メールの宛名の目安。任意）
          app_version: APP_VERSION,
          manual_version: manualMeta ? manualMeta.version : "",
          sent_at: new Date().toISOString(),
          sender: getSetting(USER_NAME_KEY),
          sender_full: fullName(),
          sender_id: deviceId(),
          site: site.name,
          site_id: site.id,
          kouji_no: site.koujiNo || "",
          customer_name: site.customerName || "",
          start_group: GROUPS[site.startGroup || 0].name,
          paused: isPaused(site),
          other_weeks: otherWeeks,
          tasks_done: (site.tasks || []).filter((t) => t.doneAt).map((t) => ({ id: t.id, done_at: t.doneAt, text: t.text })),
          pauses: site.pauses || [],
          members: site.members || [],
          period: { start, end },
          week: wk.mon, // この報告の週（月曜）
          processes,
          memo: (dr.memo || "").trim(),
          customer: { done_other: (dr.doneOther || "").trim(), next: (dr.next || "").trim() },
          photos: entries.map((e) => ({
            id: e.photo.id,
            file: e.file.name,
            kind: isRecordPhoto(e.photo) ? "record" : "report",
            customer: isCustomerPhoto(e.photo),
            process_no: processOf(e.photo.processId).no,
            process: processOf(e.photo.processId).name,
            date: e.photo.dateKey,
            taken_at: e.photo.takenAt,
            item_id: e.photo.itemId || "",
            item: e.photo.itemId && manualMeta ? ((manualMeta.items.find((x) => x.id === e.photo.itemId) || {}).name || "") : "",
            check_id: e.photo.checkKey && e.photo.checkKey.includes("|#") ? e.photo.checkKey.split("|#")[1] : "",
            check: isRecordPhoto(e.photo) && e.photo.checkKey ? checkTextOf(e.photo.itemId, e.photo.checkKey) : "",
          })),
          checks: checkSummary,
          progress,
        };
        const jsonName = safeFileName(`報告_${getSetting(USER_NAME_KEY) || "名前なし"}_${site.name}_${start}_${end}.json`); // Boxで一覧した時に誰の報告か分かるよう名前も入れる
        const jsonFile = new File([JSON.stringify(payload, null, 2)], jsonName, { type: "application/json" });
        const files = [jsonFile, ...entries.map((e) => e.file)];
        const res = await deliverToBox(files, jsonName, email);
        if (!res) return; // キャンセル時はシートを開いたまま
        // 送った時の名前と、お客様向けの番号（下書きの「写真01」）を写真に残す（過去の報告から同じ名前・番号で保存できるように）
        let custNo = 0;
        const custOrder = payload.photos.filter((x) => x.customer).sort((a, b) => a.process_no - b.process_no || (a.taken_at < b.taken_at ? -1 : a.taken_at > b.taken_at ? 1 : 0));
        const noOf = new Map(custOrder.map((x) => [x.id, ++custNo]));
        const sentPhotos = entries.map((e) => Object.assign(e.photo, { sentName: e.file.name, sentCustNo: noOf.get(e.photo.id) || null }));
        await dbPutMany("photos", sentPhotos);
        close();
        const memoText = (dr.memo || "").trim();
        if (confirmDelivered(res, "OK で、送った写真を報告済みにします。")) markReported(memoText, { photoIds: picks.map((p) => p.id), start, end, week: wk.mon, textOnly });
        else toast(res.how === "saved" ? "報告済みにはしていません。保存先を確かめて、よければ報告タブの「ほかの記録のしかた」から報告済みにしてください" : "報告済みにはしていません。送れたら報告タブの「ほかの記録のしかた」から報告済みにしてください");
      })
    );
    if (PC_SAVE) body.appendChild(pickDirButton());
    body.appendChild(sheetButton("キャンセル", "btnSecondary", close));
  });
}

/* ---------- アプリ外で報告した週・報告しない週 ----------
   写真を別の方法で送った週や、自分は担当しない週（もう一人が報告する等）を「済み」にして、未送信・遅れに出さない */
function markWeekOther(site, wk, kind, cands) {
  const photosLeft = cands.filter((p) => p.dateKey <= wk.sat && (isRecordPhoto(p) || p.processId)); // 未振り分けは報告済みにしない
  const word = weekWord(wk.mon);
  openSheet(kind === "external" ? "アプリ外で報告済みにする" : `${word}は報告なしにする`, (body, close) => {
    const note = document.createElement("div");
    note.className = "mutedText";
    note.textContent =
      kind === "external"
        ? `${fmtDate(wk.mon)}〜${fmtDate(wk.sat)}の報告を、アプリの外（別のメールなど）で済ませた週として記録します。`
        : `${fmtDate(wk.mon)}〜${fmtDate(wk.sat)}は、この現場の報告をしない週として記録します（遅れに数えません）。`;
    body.appendChild(note);
    let chk = null;
    if (kind === "external" && photosLeft.length) {
      const l = document.createElement("label");
      l.className = "checkOpt";
      l.innerHTML = `<input type="checkbox" checked> まだ報告していない写真${photosLeft.length}枚も報告済みにする`;
      chk = l.querySelector("input");
      body.appendChild(l);
    }
    const lab = document.createElement("label");
    lab.className = "fieldLabel";
    lab.textContent = kind === "external" ? "メモ（任意）：どう報告したか" : "理由（任意）：例「先輩が報告」「工事なし」";
    const memo = document.createElement("input");
    memo.className = "sheetInput";
    body.appendChild(lab);
    body.appendChild(memo);
    body.appendChild(
      sheetButton("記録する", "btnPrimary btnLarge", async () => {
        const report = { id: newId(), siteId: site.id, start: wk.mon, end: wk.sat, createdAt: new Date().toISOString(), memo: memo.value.trim(), week: wk.mon, kind };
        moveDraftToReport(site, report);
        await dbPut("reports", report);
        if (chk && chk.checked) {
          photosLeft.forEach((p) => {
            p.reportId = report.id;
            p.sendPick = false;
            delete p.sentName; // アプリから送っていないので、送った時の名前は無い
            delete p.sentCustNo;
          });
          await dbPutMany("photos", photosLeft);
          const e = wk.sat < todayKey() ? wk.sat : todayKey();
          if (!site.lastReportEnd || site.lastReportEnd < e) site.lastReportEnd = e;
        }
        delete site.draftReportId; // 前に送りかけた報告の番号を次の週に使い回さない
        delete site.redoWeek;
        setChosenWeek(site.id, ""); // 送る週は今週に戻す
        site.processes = [];
        await dbPut("sites", site);
        close();
        toast(kind === "external" ? "アプリ外で報告済みにしました" : `${word}は報告なしにしました`);
        scheduleStatePush();
        renderReport();
        notifyStatus(site, { status: "week", week: wk.mon, week_kind: kind, memo: report.memo }, kind === "external" ? "アプリ外で報告したことを上司に知らせる" : "今週は報告なしと上司に知らせる");
      })
    );
    body.appendChild(sheetButton("キャンセル", "btnSecondary", close));
  });
}

// 報告済みにした報告を取り消す（送り間違い・送り直したい時）。写真は「送る写真」に戻し、
// Boxへ送った時の報告番号を戻すので、直して送り直すと見守りでは新しい方に置き換わる
async function undoReport(r) {
  if (r.kind) return cancelWeekOther(r);
  const site0 = currentSite();
  const latest = site0 ? (await dbGetAll("reports", "siteId", site0.id)).filter((x) => !x.kind).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0] : null;
  if (!latest || latest.id !== r.id) return alert("取り消して送り直せるのは、一番新しい報告だけです。");
  if (site0.draftReportId && r.sentReportId && site0.draftReportId !== r.sentReportId && !confirm("送信の途中（報告済みにしていない）の報告があります。それより前の報告を取り消して送り直しますか？")) return;
  const msg =
    `${fmtDate(r.start)}〜${fmtDate(r.end)}の報告を取り消して、写真を「送る写真」に戻しますか？\n` +
    `上司にはもう届いています。直して報告タブの「送る」で送り直すと、見守りでは新しい方に置き換わります。`;
  if (!confirm(msg)) return;
  const site = currentSite();
  if (!site) return;
  const photos = (await getSitePhotos(site.id)).filter((p) => p.reportId === r.id);
  photos.forEach((p) => {
    p.reportId = null;
    p.sendPick = true;
    if (r.week && weekMon(p.dateKey || r.week) !== r.week) p.sendWeek = r.week; // その週に含めていた写真は、送り直す週にそのまま入れておく
  });
  if (photos.length) await dbPutMany("photos", photos);
  await dbDeleteMany("reports", [r.id]);
  if (r.sentReportId) site.draftReportId = r.sentReportId;
  if (r.week) {
    site.redoWeek = r.week; // 送り直す時に元の週の報告として扱う
    setChosenWeek(site.id, r.week);
  }
  restoreDraftFromReport(site, r);
  if (r.memo) site.reportDraft = { ...(site.reportDraft || {}), memo: r.memo };
  await forgetWeek(site, r.week);
  await dbPut("sites", site);
  toast(`報告を取り消しました（写真${photos.length}枚を「送る写真」に戻しました）`);
  goReport();
}
// 対象の週の報告（済みなら、その記録）
function weekReportOf(wk, reports) {
  const made = (r) => (r.createdAt ? toDateKey(new Date(r.createdAt)) : r.end);
  return (reports || []).filter((r) => r.week === wk.mon || (!r.week && made(r) >= addDays(wk.mon, 4) && made(r) <= addDays(wk.mon, 10))).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0] || null;
}

// 取り消した週を、同期で受け取った「別の端末で報告した週」からも外す（自分の報告も置き場所を通って戻ってくるため）
async function forgetWeek(site, week) {
  if (!week) return;
  const left = (await dbGetAll("reports", "siteId", site.id)).some((x) => x.week === week);
  if (left) return;
  site.remoteWeeks = (site.remoteWeeks || []).filter((w) => w !== week);
  site.forgotWeeks = [...new Set([...(site.forgotWeeks || []), week])];
  scheduleStatePush();
}

async function cancelWeekOther(r) {
  if (!confirm(`${fmtDate(r.start)}〜${fmtDate(r.end)}の「${r.kind === "external" ? "アプリ外で報告" : "報告なし"}」を取り消しますか？`)) return;
  await dbDeleteMany("reports", [r.id]);
  const site = currentSite();
  if (site) {
    const photos = (await getSitePhotos(site.id)).filter((p) => p.reportId === r.id);
    photos.forEach((p) => {
      p.reportId = null;
      if (!isRecordPhoto(p)) p.sendPick = true; // 報告タブに「送る写真」として戻す（undoReport と同じ）
      if (r.week && weekMon(p.dateKey || r.week) !== r.week) p.sendWeek = r.week;
    });
    if (photos.length) await dbPutMany("photos", photos);
    if (r.procNotes || r.reportDraft) restoreDraftFromReport(site, r);
    await forgetWeek(site, r.week);
    await dbPut("sites", site);
  }
  toast("取り消しました");
  renderReport();
}

// 「報告済みにする」ボタン：どう報告したかを3つから選ぶ（Boxへ送信した後の確認からは markReported に直接進む）
async function chooseReportedKind() {
  const site = currentSite();
  if (!site) return;
  // 対象の週がもう済んでいる時は、何で済んだかを見せて、間違えた時の取り消しだけを出す
  const allReps = await dbGetAll("reports", "siteId", site.id);
  const allC = unreported(await getSitePhotos(site.id));
  const selMon = chosenWeek(site, allReps, allC);
  const w = reportWeek(site, allReps, todayKey(), selMon);
  if (w.state === "done") {
    const r = weekReportOf(w, allReps);
    const extra = allC.filter((p) => p.sendPick && photoWeek(p) === selMon);
    return openSheet(`${w.word}は報告済みです`, (body, close) => {
      const box = document.createElement("div");
      box.className = "summaryBox";
      box.innerHTML =
        `${fmtDate(w.mon)}〜${fmtDate(w.sat)}の報告は済んでいます。` +
        (r ? `<br>${r.kind === "external" ? "アプリ外で報告" : r.kind === "skip" ? "報告なし" : "アプリから送信"}（${esc(fmtDateTime(r.createdAt))}）${r.memo ? "<br>" + esc(r.memo) : ""}` : "") +
        `<br><span class="mutedText">写真を入れ足して追加で送る時は、そのまま報告タブの「送る」から送れます。</span>`;
      body.appendChild(box);
      if (extra.length)
        body.appendChild(
          sheetButton(`追加で送った写真${extra.length}枚を報告済みにする`, "btnPrimary btnLarge", () => {
            close();
            markReported("");
          })
        );
      if (r)
        body.appendChild(
          sheetButton(r.kind ? "この記録を取り消す" : "この報告を取り消して送り直す", "btnOutline", () => {
            close();
            undoReport(r);
          })
        );
      body.appendChild(sheetButton("閉じる", "btnGhost", close));
    });
  }
  const cands = allC.filter((p) => photoWeek(p) === selMon);
  const picks = cands.filter((p) => p.sendPick);
  const wk = { mon: selMon, sat: addDays(selMon, 5) };
  openSheet(`報告済みにする（${fmtDate(wk.mon)}〜${fmtDate(wk.sat)}）`, (body, close) => {
    const opt = (title, sub, cls, fn, disabled) => {
      const b = document.createElement("button");
      b.className = "kindOpt " + cls;
      b.disabled = !!disabled;
      b.innerHTML = `<b>${title}</b><small>${sub}</small>`;
      b.addEventListener("click", () => {
        close();
        fn();
      });
      body.appendChild(b);
    };
    opt("アプリから送った", picks.length ? `Boxへ送信した報告。「送る写真」${picks.length}枚を報告済みにします` : "「送る写真」に選んだ写真がありません", "primary", () => markReported(""), !picks.length);
    opt("アプリ外で報告した", "別のメールなどで報告した週として記録します", "", () => markWeekOther(site, wk, "external", cands));
    opt(`${w.word}は報告なし`, "自分は担当しない・工事が無かった週など。遅れに数えません", "", () => markWeekOther(site, wk, "skip", cands));
    body.appendChild(sheetButton("キャンセル", "btnSecondary", close));
  });
}

// 報告済みにする：「送る写真」に選んだ写真（Boxへ送った写真）だけを報告済みにする。選ばなかった写真は次の報告に残る。
// opts を渡さない時（「報告済みにする」→「アプリから送った」）は、今「送る写真」になっている写真を対象にする
async function markReported(memo = "", opts = null) {
  if (typeof memo !== "string") memo = "";
  const site = currentSite();
  if (!site) return;
  const all = await getSitePhotos(site.id);
  const reports = await dbGetAll("reports", "siteId", site.id);
  const ids = opts && opts.photoIds ? new Set(opts.photoIds) : null;
  // 未振り分けの報告写真は、工程が無いまま報告済みにしない（①で振り分けてから）
  const sorted = (p) => isRecordPhoto(p) || !!p.processId;
  const selMon = opts && opts.week ? opts.week : chosenWeek(site, reports, unreported(all));
  const picked = ids ? all.filter((p) => ids.has(p.id) && !p.reportId) : unreported(all).filter((p) => p.sendPick && photoWeek(p) === selMon);
  const targets = picked.filter(sorted);
  if (!ids && picked.length > targets.length) {
    alert(`まだ振り分けていない写真が${picked.length - targets.length}枚あります。報告タブの①で工程を選んでから、報告済みにしてください`);
    return;
  }
  if (!targets.length && !(opts && opts.textOnly)) {
    toast("「送る写真」に選んだ写真がありません");
    return;
  }
  const wk = { mon: selMon, sat: addDays(selMon, 5) };
  const dates = targets.map((p) => p.dateKey).sort();
  const start = opts && opts.start ? opts.start : dates.length && dates[0] < wk.mon ? dates[0] : wk.mon; // 写真が無い時は週の初めから
  let end = opts && opts.end ? opts.end : [wk.sat, dates[dates.length - 1]].filter(Boolean).sort().pop();
  if (end > todayKey()) end = todayKey();
  const report = { id: newId(), siteId: site.id, start, end, createdAt: new Date().toISOString(), memo, week: wk.mon, sentReportId: site.draftReportId || "" };
  if (opts && opts.textOnly && !targets.length) report.textOnly = true; // 写真なしで送った報告（過去の報告で「写真なし」と出す・取り消せる）
  moveDraftToReport(site, report);
  // 「アプリから送った」で報告済みにした時も、送った写真が全部そろっていれば送った時の名前を残す（取りやめた送信の名前が混ざる時は消す）
  const sentNow = !!(opts && opts.photoIds) || targets.every((p) => p.sentName);
  targets.forEach((p) => {
    p.reportId = report.id;
    p.sendPick = false;
    if (!sentNow) {
      delete p.sentName;
      delete p.sentCustNo;
    }
  });
  await dbPut("reports", report);
  await dbPutMany("photos", targets);
  if (!site.lastReportEnd || site.lastReportEnd < end) site.lastReportEnd = end;
  delete site.draftReportId;
  delete site.redoWeek;
  setChosenWeek(site.id, ""); // 送る週は今週に戻す
  site.processes = []; // 「今回の工程」は次の週に持ち越さない（未報告の写真がある工程は自動で出る）
  await dbPut("sites", site);
  toast(`報告済みにしました（${fmtDate(wk.mon)}〜${fmtDate(wk.sat)}の週・写真${targets.length}枚）`);
  scheduleStatePush(); // 報告の要約を、上司のスマホの見守りに届ける
  goReport();
  // アプリから送った時は、そのままお客様メール用の写真を保存できるように案内する（後からでも「過去の報告」から保存できる）
  if (opts && opts.photoIds && targets.some(isCustomerPhoto) && getSetting(CUST_OFFER_KEY) !== "0") offerCustomerPhotos(site, targets);
}
// 送ったあとの「お客様メール用の写真」の案内。慣れた人は設定（またはこの案内）で出さないようにできる
const CUST_OFFER_KEY = "genba-photo-cust-offer";
function offerCustomerPhotos(site, photos) {
  const n = photos.filter((p) => (p.sentName ? p.sentCustNo : isCustomerPhoto(p))).length;
  openSheet("お客様メール用の写真", (body, close) => {
    const p = document.createElement("p");
    p.className = "sheetText";
    p.textContent =
      `上司への報告は、これで済みです。` +
      `iPhone でお客様へのメールを作る時は、お客様向けの写真（${n}枚）をここで手元に保存できます（どこにも送りません）。` +
      `PC で作る時は不要です。会社の PC が、Box の報告のフォルダの中に「お客様向け」フォルダとして自動で用意します。` +
      `保存する時は共有画面の「"ファイル"に保存」を選ぶと、お客様への報告メールの下書きと同じ「写真01_…」の名前が残ります。後からでも「過去の報告」から保存できます。`;
    body.appendChild(p);
    body.appendChild(sheetButton("iPhone に保存する", "btnPrimary", () => {
      close();
      shareCustomerPhotos(site, photos);
    }));
    body.appendChild(sheetButton("閉じる", "btnOutline", close));
    body.appendChild(sheetButton("次から出さない（設定で戻せます）", "btnText", () => {
      setSetting(CUST_OFFER_KEY, "0");
      close();
      toast("次から出しません（設定の「週の報告」で戻せます）");
    }));
  });
}

/* ---------- マニュアル ---------- */
// マニュアル本文は社内データなのでアプリには入れない。tools/build_manual.py が作る
// マニュアルパック(JSON: items=項目と17分類の対応, pages=ページ画像, guides=撮影ガイド)を
// 初回に取り込み、IndexedDB(meta / manualPages)に保存して使う

let manualMeta = null; // { key:"manual", version, title, builtAt, importedAt, items, guides }

const DEFAULT_REPORT_NOTE = "お客様に見せる写真です。ゴミ・工具・資材の散乱が写らないように";
let reportNote = DEFAULT_REPORT_NOTE;

async function loadManualMeta() {
  manualMeta = await dbGet("meta", "manual");
  searchIndex = null;
  const guides = (manualMeta && manualMeta.guides) || {};
  reportNote = guides._reportNote || DEFAULT_REPORT_NOTE;
  await migrateCheckKeys();
  PROCESSES.forEach((p) => {
    const g = guides[p.id];
    // 古いパックは文字列1つ、新しいパックは {record, report}
    p.guideRecord = typeof g === "string" ? g : (g && g.record) || "";
    p.guideReport = typeof g === "object" && g ? g.report || "" : ""; // 文字列、または2〜3項目の配列
  });
}

// 見出し用の短い工程名（「大工工事（建方・上棟）」→「建方・上棟」など）
function shortProcessName(p) {
  return p.name
    .replace(/^大工工事（(.+)）$/, "$1")
    .replace(/^屋根仕上げ工事（板金）$/, "屋根板金")
    .replace(/^仕上げ：/, "");
}

function reportGuideList(p) {
  const g = p.guideReport;
  if (Array.isArray(g)) return g.filter(Boolean);
  return [g || "進み具合が分かる全景"];
}

// 撮影メモ。報告写真（お客様向け）と品質写真（マニュアル用）で撮り方が違うので、色付きラベルで分けて出す
function guideHtml(p, opts = { report: true, record: true }) {
  const lines = [];
  if (opts.record && p.guideRecord) {
    lines.push(`<div class="guideLine"><span class="kindLabel record">品質</span><span>${esc(p.guideRecord)}</span></div>`);
    // 工程カードの「撮影」は報告写真。品質写真は工程マニュアルのチェック横のカメラから撮る
    if (opts.recordHint) lines.push(`<div class="guideHint">品質写真は「工程」タブのマニュアルで、写真要のチェック横のカメラから撮ります</div>`);
  }
  if (opts.report) {
    lines.push(`<div class="guideLine"><span class="kindLabel report">報告</span><span>${esc(reportGuideList(p).join("、"))}</span></div>`);
    lines.push(`<div class="guideNote">${esc(reportNote)}</div>`);
  }
  return lines.length ? `<div class="guideLines">${lines.join("")}</div>` : "";
}

// 大分類ごとの進み具合（今の現場のチェックと品質写真。該当なしにした項目は数えない）
// opts.site：数える現場（無ければ今の現場）。opts.ownOnly：自分のチェック・写真だけで数える（上司に送る進み具合）
function groupProgress(g, recs, recPhotos, opts = {}) {
  const out = { checks: 0, checksDone: 0, checksNa: 0, photos: 0, photosDone: 0 };
  if (!manualMeta || (!recs && !currentSiteId)) return out;
  recs = recs || siteCheckRecs;
  recPhotos = recPhotos || siteRecordPhotos;
  const site = opts.ownOnly ? null : opts.site || currentSite();
  manualMeta.items
    .filter((it) => g.cats.includes(it.cat))
    .forEach((it) => {
      const rec = recs[it.id];
      if (rec && rec.na) return;
      ((it.text && it.text.checks) || []).forEach((c) => {
        const key = checkKey("checks", c);
        if (isNaCheck(rec, key)) return void out.checksNa++;
        out.checks++;
        if ((rec && rec.marks[key]) || (site && otherHasMark(site, it.id, key))) out.checksDone++;
        if (c.photo === "要" && !photoSkipped(rec, key)) {
          out.photos++;
          if (recPhotos[`${it.id}|${key}`] || (site && othersWithPhoto(site, it.id, key).length)) out.photosDone++;
        }
      });
    });
  return out;
}

// 6つの大分類カード（ホームと工程タブで共通）。withProgress なら今の現場の進み具合も出す
function renderGroupGrid(container, withProgress = false) {
  container.innerHTML = "";
  GROUPS.forEach((g) => {
    const b = document.createElement("button");
    b.className = "groupCard";
    const pr = withProgress ? groupProgress(g) : null;
    const pre = withProgress && GROUPS.indexOf(g) < ((currentSite() || {}).startGroup || 0);
    b.innerHTML =
      `<span class="groupArt">${groupArt(g)}</span>` +
      `<span class="groupName">${esc(g.name)}<span class="chev">${icon(ICONS.chevron, 18, 2.6)}</span></span>` +
      (pre
        ? `<span class="groupProg"><span class="preLabel">導入前</span></span>`
        : pr && pr.checks
        ? `<span class="groupProg">` +
          (pr.checksDone >= pr.checks ? `<span class="groupDone">${icon(ICONS.check, 12, 3.4)}完了</span>` : `<span>チェック <b>${pr.checksDone}</b>/${pr.checks}</span>`) +
          (pr.photos ? `<span><span class="kindLabel record">品質</span><b>${pr.photosDone}</b>/${pr.photos}</span>` : "") +
          `</span>`
        : "") +
      `<span class="groupSub">${esc(g.sub)}</span>`;
    b.addEventListener("click", () => openGroup(g.id));
    container.appendChild(b);
  });
}

function manualEmptyCard() {
  const card = document.createElement("div");
  card.className = "card emptyState";
  card.innerHTML =
    '<div class="emptyTitle">マニュアルを取り込みましょう</div>' +
    `<div class="emptyText">${gasOn() ? "「合言葉で受け取る」を押すと、このiPhoneの中に保存されます（初回のみ・Wi-Fi で）。" : "設定で合言葉を入れると、ボタン1つで受け取れます。Boxにある「マニュアル_○○.json」を選んで取り込むこともできます。"}写真・報告の機能はマニュアルがなくても使えます。</div>`;
  if (gasOn()) card.appendChild(sheetButton("合言葉で受け取る", "btnPrimary", receiveManualViaGas));
  card.appendChild(sheetButton("ファイルから取り込む", gasOn() ? "btnSecondary" : "btnPrimary", () => $("manualInput").click()));
  return card;
}

async function renderManual() {
  const empty = $("manualEmpty");
  empty.innerHTML = "";
  if (!manualMeta) empty.appendChild(manualEmptyCard());
  await refreshSites();
  await loadSiteChecks();
  renderGroupGrid($("manualGroups"), !!currentSiteId);
  const reqBox = $("manualReq");
  reqBox.innerHTML = "";
  if (tebikiMeta) {
    const t = document.createElement("button");
    t.className = "manualReqBtn tebikiEntry";
    t.id = "tebikiEntryBtn";
    t.innerHTML = `<span class="mrIcon">${icon(ICONS.book || ICONS.list, 20)}</span><span class="mrText"><b>${tebikiBookIcon()}手引書を章から見る</b><small>標準施工手引書 ${tebikiMeta.pages.length}枚</small></span>${icon(ICONS.chevron, 18)}`;
    t.addEventListener("click", goTebikiList);
    reqBox.appendChild(t);
  }
  const site = currentSite();
  const lastId = manualMeta ? lastItemOf(currentSiteId, "_last") : null;
  const lastIt = lastId && manualMeta.items.find((x) => x.id === lastId);
  if (lastIt) {
    const c = document.createElement("button");
    c.className = "manualReqBtn";
    c.innerHTML = `<span class="mrIcon">${icon(ICONS.list, 20)}</span><span class="mrText"><b>続きから：${esc(lastIt.name)}</b><small>前回見ていた項目（${esc(groupOfProcess(lastIt.cat).name)}）</small></span>${icon(ICONS.chevron, 18)}`;
    c.addEventListener("click", () => openGroup(groupOfProcess(lastIt.cat).id, lastIt.id));
    reqBox.appendChild(c);
  }
  if (site && manualMeta) {
    const cov = await recordCoverage(site.id);
    const sm = await siteSummary(site);
    const b = document.createElement("button");
    b.className = "manualReqBtn";
    b.innerHTML =
      `<span class="mrIcon">${icon(ICONS.camera, 20)}</span><span class="mrText"><b>写真要の一覧</b><small>品質写真 ${cov.done}/${cov.total}${sm.missing.length ? `・<span class="em">撮り忘れ ${sm.missing.length}件</span>` : ""}</small></span>${icon(ICONS.chevron, 18)}`;
    b.addEventListener("click", () => openRequired("all"));
    reqBox.appendChild(b);
  }
}

let currentGroupId = "g1";
let groupItems = [];       // 表示中の大分類に含まれる項目（17分類の順→PDFの順）
let currentItemIdx = 0;
let currentMTab = "check";
let siteCheckRecs = {};    // itemId → チェック記録
let siteRecordPhotos = {}; // "項目ID|区分|チェック文" → 品質写真（最新の1枚）
let siteRecordLists = {};  // 同じ鍵 → 品質写真の全部（古い順）。1つのチェックに何枚でも撮れる


function allManualItems() {
  if (!manualMeta) return [];
  return GROUPS.flatMap((g) => g.cats.flatMap((pid) => manualMeta.items.filter((it) => it.cat === pid)));
}

// 読み込みが重なった時（同期の取り込み中に現場を切り替えた等）に、2つの現場の記録が混ざらないよう、
// 手元で組み立ててから、最後に「いちばん新しい呼び出し」かつ「今の現場のまま」の時だけ入れ替える
let loadChecksGen = 0;
async function loadSiteChecks() {
  const gen = ++loadChecksGen;
  const siteId = currentSiteId;
  const recs = {};
  const photos = {};
  const lists = {};
  if (siteId) {
    (await dbGetAll("checks", "siteId", siteId)).forEach((r) => (recs[r.itemId] = r));
    (await getSitePhotos(siteId))
      .filter(isRecordPhoto)
      .sort((a, b) => (a.takenAt < b.takenAt ? -1 : 1))
      .forEach((p) => {
        const k = `${p.itemId}|${p.checkKey}`;
        photos[k] = p;
        (lists[k] = lists[k] || []).push(p);
      });
  }
  if (gen !== loadChecksGen || siteId !== currentSiteId) return; // もっと新しい読み込みが始まっている
  siteCheckRecs = recs;
  siteRecordPhotos = photos;
  siteRecordLists = lists;
}

function checkRecOf(itemId) {
  return siteCheckRecs[itemId] || { key: `${currentSiteId}|${itemId}`, siteId: currentSiteId, itemId, na: false, marks: {} };
}

function itemProgress(it) {
  const rec = checkRecOf(it.id);
  const all = (it.text && it.text.checks) || [];
  const checks = all.filter((c) => !isNaCheck(rec, checkKey("checks", c)));
  const done = checks.filter((c) => isMarkedHere(rec, it.id, checkKey("checks", c))).length;
  // チェックを全部「なし」にした項目は、項目ごと該当なしと同じ扱い（完了とは分ける）
  return { done, total: checks.length, na: rec.na || (all.length > 0 && checks.length === 0) };
}
// チェックポイントが無い工程は「済みにする」で完了にする。印は marks に入れる（同期・報告に乗る。区分が "done" なので
// チェックの数・見守りの進み具合には入らない）。マニュアル改訂でチェックが足されたら、普通のチェックに切り替わる
const ITEM_DONE_KEY = "done|済み";
function noCheckItem(it) {
  return !!(it && it.text) && !((it.text.checks || []).length);
}
// チェックが全部済んだか（写真は別に数える）
function itemDone(it) {
  if (noCheckItem(it)) {
    const rec = checkRecOf(it.id);
    return !rec.na && isMarkedHere(rec, it.id, ITEM_DONE_KEY);
  }
  const pr = itemProgress(it);
  return !pr.na && pr.total > 0 && pr.done >= pr.total;
}
// 工程ページの「3/7」。全部済んだら「✓ 完了」
function checkProgHtml(it) {
  const pr = itemProgress(it);
  if (pr.na && !checkRecOf(it.id).na) return "すべて該当なし";
  return itemDone(it) ? `${icon(ICONS.check, 14, 3)}完了` : `${pr.done}/${pr.total}`;
}
// 事前準備の進み具合（工程の完了・進み具合には入れない）
function prepProgress(it) {
  const rec = checkRecOf(it.id);
  const prep = (it.text && it.text.prep) || [];
  return { done: prep.filter((c) => rec.marks[checkKey("prep", c)]).length, total: prep.length };
}
function prepDone(it) {
  const pr = prepProgress(it);
  return !!currentSiteId && !checkRecOf(it.id).na && pr.total > 0 && pr.done >= pr.total;
}
function setPrepProg(it) {
  const fin = prepDone(it);
  const prog = $("prepProgress");
  if (prog) {
    const pr = prepProgress(it);
    prog.innerHTML = fin ? `${icon(ICONS.check, 14, 3)}準備OK` : `${pr.done}/${pr.total}`;
    prog.classList.toggle("complete", fin);
  }
  const tab = document.querySelector('.itemTab[data-mtab="flow"]');
  if (tab) tab.innerHTML = "作業手順" + (fin ? `<span class="tabDone" aria-label="準備OK">${icon(ICONS.check, 10, 3.6)}</span>` : "");
}

function setCheckProg(it) {
  const prog = $("checkProgress");
  if (!prog) return;
  prog.innerHTML = checkProgHtml(it);
  prog.classList.toggle("complete", itemDone(it));
  if ($("checkDoneBanner")) $("checkDoneBanner").hidden = !itemDone(it);
}
// チェックを付けて全部済んだ瞬間に知らせる
function toastIfCompleted(it, wasDone) {
  if (!wasDone && itemDone(it)) toast(`「${it.name}」のチェックが完了しました`);
}

// 段階ごとに、その現場で最後に見ていた項目を覚えておく（段階を開くたびに最初の項目に戻らないように）
const LAST_ITEM_KEY = "genba-photo-last-item";
function lastItemOf(siteId, gid) {
  try {
    const o = JSON.parse(localStorage.getItem(LAST_ITEM_KEY) || "{}");
    return (o[siteId || "-"] || {})[gid] || null;
  } catch (e) {
    return null;
  }
}
function rememberLastItem(siteId, gid, itemId) {
  try {
    const o = JSON.parse(localStorage.getItem(LAST_ITEM_KEY) || "{}");
    o[siteId || "-"] = { ...(o[siteId || "-"] || {}), [gid]: itemId, _last: itemId };
    localStorage.setItem(LAST_ITEM_KEY, JSON.stringify(o));
  } catch (e) {}
}

// itemId を指定すると、その項目を開いた状態で表示する（指定がなければ、その段階で最後に見ていた項目）
async function openGroup(gid, itemId) {
  currentGroupId = gid;
  const g = groupOf(gid);
  const idx = GROUPS.indexOf(g);
  const stepper = $("groupStepper");
  stepper.innerHTML = "";
  await refreshSites();
  await loadSiteChecks();
  GROUPS.forEach((x, i) => {
    const b = document.createElement("button");
    const pr = groupProgress(x);
    const pre = i < ((currentSite() || {}).startGroup || 0);
    b.className = "step" + (pre || (pr.checks && pr.checksDone === pr.checks) ? " done" : "") + (i === idx ? " current" : "");
    b.innerHTML = `<span class="stepDot"></span><span>${esc(x.name)}</span>`;
    b.addEventListener("click", () => openGroup(x.id));
    stepper.appendChild(b);
  });
  $("groupTitle").textContent = g.name;
  $("groupDesc").textContent = g.desc;
  $("groupHeroArt").innerHTML = groupArt(g, 100);

  groupItems = manualMeta ? g.cats.flatMap((pid) => manualMeta.items.filter((it) => it.cat === pid)) : [];
  $("groupEmpty").innerHTML = "";
  if (!manualMeta) $("groupEmpty").appendChild(manualEmptyCard());
  $("groupView").classList.toggle("hasItems", groupItems.length > 0);
  $("itemTabs").hidden = !groupItems.length;
  $("itemDetail").hidden = !groupItems.length;
  const want = itemId || lastItemOf(currentSiteId, gid);
  const found = want ? groupItems.findIndex((it) => it.id === want) : -1;
  currentItemIdx = found >= 0 ? found : 0;
  renderItemStrip();
  showView("groupView");
  if (groupItems.length) await renderItem();
  else renderNavButtons();
}

function renderItemStrip(scrollToActive = true) {
  const strip = $("itemStrip");
  strip.innerHTML = "";
  let lastCat = "";
  groupItems.forEach((it, i) => {
    const g = groupOf(currentGroupId);
    if (g.cats.length > 1 && it.cat !== lastCat) {
      const label = document.createElement("span");
      // その工程の項目が全部済んだら、工程名にも ✓（該当なしの項目は数えない）
      const inCat = groupItems.filter((x) => x.cat === it.cat && !itemProgress(x).na);
      const catDone = inCat.length > 0 && inCat.every(itemDone);
      label.className = "stripCat" + (catDone ? " done" : "");
      label.textContent = (catDone ? "✓ " : "") + processOf(it.cat).short;
      strip.appendChild(label);
    }
    lastCat = it.cat;
    const pr = itemProgress(it);
    const fin = itemDone(it);
    const b = document.createElement("button");
    b.className = "itemChip" + (i === currentItemIdx ? " active" : "") + (pr.na ? " na" : "") + (fin ? " done" : "");
    b.innerHTML =
      (it.no ? `<span class="itemChipNo">${esc(it.no)}</span>` : "") +
      `<span class="itemChipName">${esc(it.name)}</span>` +
      (fin ? `<span class="chipDone" aria-label="完了">${icon(ICONS.check, 12, 3.4)}</span>` : "");
    b.addEventListener("click", async () => {
      currentItemIdx = i;
      renderItemStrip();
      await renderItem();
    });
    strip.appendChild(b);
  });
  // 選んだ項目を横方向だけ中央へ寄せる（scrollIntoView は画面ごと縦にも動いてしまうので使わない）
  const active = strip.querySelector(".itemChip.active");
  if (active && scrollToActive) strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
}

/* ---------- PC で横並び（工程の並び・写真の工程チップなど）を動かす ----------
   ・横に動く欄の上でマウスのホイールを回すと、横に動く（端まで行ったら、いつも通り画面が縦に動く）
   ・マウスの PC では、工程の並びと写真の工程チップの左右に ◀ ▶ を出す（まだ先がある方だけ）。iPhone では出さない */
const FINE_POINTER = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
function hScrollableOf(target) {
  for (let el = target; el && el !== document.body; el = el.parentElement) {
    if (!(el instanceof HTMLElement) || el.scrollWidth <= el.clientWidth + 1) continue;
    const ox = getComputedStyle(el).overflowX;
    if (ox === "auto" || ox === "scroll") return el;
  }
  return null;
}
document.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; // 拡大・Shift＋ホイール・タッチパッドの横なではそのまま
    const el = hScrollableOf(e.target);
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max - 1)) return;
    e.preventDefault();
    el.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
  },
  { passive: false }
);
function setupHScrollArrows(el) {
  if (!el || !FINE_POINTER) return;
  const wrap = document.createElement("div");
  wrap.className = "hsWrap";
  el.parentNode.insertBefore(wrap, el);
  wrap.appendChild(el);
  const mk = (dir) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `hsArrow hsArrow${dir}`;
    b.setAttribute("aria-label", dir === "L" ? "左へ" : "右へ");
    b.textContent = dir === "L" ? "◀" : "▶";
    b.addEventListener("click", () => el.scrollBy({ left: (dir === "L" ? -1 : 1) * el.clientWidth * 0.7, behavior: "smooth" }));
    wrap.appendChild(b);
    return b;
  };
  const left = mk("L");
  const right = mk("R");
  const update = () => {
    const max = el.scrollWidth - el.clientWidth;
    left.hidden = el.scrollLeft <= 2;
    right.hidden = el.scrollLeft >= max - 2;
  };
  el.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  new MutationObserver(() => setTimeout(update, 0)).observe(el, { childList: true }); // 描き直しの後（中央寄せの後）に合わせる
  if (window.IntersectionObserver) new IntersectionObserver(update).observe(el); // 画面が切り替わって見えた時
  if (window.ResizeObserver) new ResizeObserver(update).observe(el);
  update();
}
setupHScrollArrows($("itemStrip"));
setupHScrollArrows($("albumChips"));

function renderNavButtons() {
  const all = allManualItems();
  const cur = groupItems[currentItemIdx];
  const pos = cur ? all.findIndex((x) => x.id === cur.id) : -1;
  const prev = pos > 0 ? all[pos - 1] : null;
  const next = pos >= 0 && pos < all.length - 1 ? all[pos + 1] : null;
  const set = (btn, it, arrowLeft) => {
    btn.disabled = !it;
    btn.innerHTML = it
      ? arrowLeft
        ? `${icon(ICONS.back, 18)}<span>${esc(it.name)}</span>`
        : `<span>${esc(it.name)}</span>${icon(ICONS.chevron, 18)}`
      : arrowLeft
      ? "最初の項目"
      : "最後の項目";
    btn.onclick = it ? () => openItemAnywhere(it.id) : null;
  };
  set($("itemPrevBtn"), prev, true);
  set($("itemNextBtn"), next, false);
}

// 別の大分類の項目へも移動できる（前後の項目・開始条件/後工程から）
async function openItemAnywhere(itemId) {
  const it = manualMeta && manualMeta.items.find((x) => x.id === itemId);
  if (!it) return;
  const g = groupOfProcess(it.cat);
  if (g.id === currentGroupId) {
    currentItemIdx = groupItems.findIndex((x) => x.id === itemId);
    renderItemStrip();
    await renderItem();
    window.scrollTo(0, 0);
  } else {
    await openGroup(g.id, itemId);
  }
}

async function renderItem() {
  const it = groupItems[currentItemIdx];
  if (!it) return;
  rememberLastItem(currentSiteId, currentGroupId, it.id);
  renderNavButtons();
  document.querySelectorAll(".itemTab").forEach((t) => t.classList.toggle("active", t.dataset.mtab === currentMTab));
  releaseUrls("manual");
  const box = $("itemDetail");
  const tx = it.text || null;
  const rec = checkRecOf(it.id);
  const p = processOf(it.cat);
  let html =
    `<div class="itemHead">${it.no ? `<span class="itemHeadNo">${esc(it.no)}</span>` : ""}` +
    `<div class="itemHeadText"><div class="itemTitle">${esc(it.name)}</div><div class="itemCat">${esc(p.name)}</div></div>` +
    // この現場に無い項目を、開いてすぐ「なし」にできるよう、項目名の右に置く
    (currentSiteId && currentMTab === "check" && tx
      ? `<button class="naHeadBtn${rec.na ? " on" : ""}" data-na="1">${rec.na ? `${icon(ICONS.check, 14, 3)}該当なし` : "該当なし"}</button>`
      : "") +
    `</div>`;
  if (tx && tx.summary) html += `<div class="itemSummary">${esc(tx.summary)}</div>`;

  if (currentMTab === "check") {
    if (!tx) {
      html += `<div class="emptyNote">このマニュアルには文章データが入っていません。設定から最新版のマニュアルを取り込み直すと、ポイントやチェックポイントが表示されます。</div>`;
    } else {
      html +=
        `<div class="secHead">${icon(ICONS.checkSquare, 22)}チェックポイント<span class="secRight">` +
        (tx.checks.length ? `<span id="checkProgress"${itemDone(it) ? ' class="complete"' : ""}>${checkProgHtml(it)}</span>` : "") +
        `<button class="miniBtn" data-go="docs">原本を見る${icon(ICONS.chevron, 14)}</button></span></div>`;
      // チェックが全部済んだら、一覧の上にずっと出す（小さな「完了」だけだと気づきにくいため）
      if (tx.checks.length) html += `<div id="checkDoneBanner" class="checkDoneBanner"${itemDone(it) ? "" : " hidden"}>${icon(ICONS.check, 18, 3.4)}<b>COMPLETE！</b><span>この項目のチェックはすべて済みです</span></div>`;
      html += tx.checks.length
        ? `<div class="checkList">${tx.checks.map((c) => checkRowHtml("checks", c, rec, it)).join("")}</div>`
        : currentSiteId && !rec.na
        ? itemDoneBoxHtml(it, rec)
        : `<div class="emptyNote">チェック項目はまだ登録されていません。</div>`;
      if (!currentSiteId) html += `<div class="hint">上の「今の現場」から現場を登録すると、チェックを記録できます。</div>`;
      // 該当なしにしている時は、チェックが押せない理由が分かるよう、チェックのすぐ下に出す
      else if (rec.na) html += `<div class="naNote">この現場では「該当なし」にしています（チェック・写真は数えません）。戻す時は項目名の右の「該当なし」を押してください。</div>`;
      html += `<div id="memoSection" class="memoSection"></div>`;
      // 毎回は読まない情報は、見出しだけ出して開け閉めする（閉じたかどうかは次も覚えておく）
      if (tx.purpose.length || tx.goal.length) {
        html += `<details class="foldBox pointBox" data-fold="points"${foldOpen("points") ? " open" : ""}><summary class="pointTitle">${icon(ICONS.bulb, 20)}この項目のポイント<span class="foldMark">${icon(ICONS.chevron, 16)}</span></summary>`;
        if (tx.purpose.length) html += `<ul class="pointList">${tx.purpose.map(lineHtml).join("")}</ul>`;
        if (tx.goal.length) html += `<div class="pointSub">ゴール</div><ul class="pointList">${tx.goal.map(lineHtml).join("")}</ul>`;
        html += `</details>`;
      }
      html += `<details class="foldBox guideBoxDetail" data-fold="guide"${foldOpen("guide") ? " open" : ""}><summary class="foldTitle">${icon(ICONS.camSmall, 20)}撮影ガイド<span class="foldMark">${icon(ICONS.chevron, 16)}</span></summary>${guideHtml(p)}</details>`;
    }
    if (it.pages.length > 1) {
      html += `<div class="secHead">${icon(ICONS.photo, 22)}参考図・写真</div><div class="figStrip" id="figStrip"></div>`;
    }
    html += relatedSoonHtml();
  } else if (currentMTab === "flow") {
    if (!tx) {
      html += `<div class="emptyNote">最新版のマニュアルを取り込み直すと、作業の流れが表示されます。</div>`;
    } else {
      html += `<div class="secHead">${icon(ICONS.list, 22)}作業の流れ</div><div class="flowList">`;
      html += tx.before.map((f) => flowCardHtml("前の工程", f)).join("");
      if (tx.before.length) html += `<div class="flowArrow">▼</div>`;
      html += `<div class="flowCard current"><span class="flowLabel">この項目</span>${esc(it.name)}</div>`;
      if (tx.after.length) html += `<div class="flowArrow">▼</div>`;
      html += tx.after.map((f) => flowCardHtml("次の工程", f)).join("");
      html += `</div>`;
      if (tx.timing.length) {
        html += `<div class="secHead">${icon(ICONS.bell, 22)}タイミング</div><div class="timingRow">${tx.timing
          .map((x) => `<span>${esc(x)}</span>`)
          .join("")}</div>`;
      }
      html += `<div class="secHead">${icon(ICONS.checkSquare, 22)}事前準備${tx.prep.length && currentSiteId ? `<span class="secRight"><span id="prepProgress"></span></span>` : ""}</div>`;
      html += tx.prep.length
        ? `<div class="checkList">${tx.prep.map((c) => checkRowHtml("prep", c, rec, it)).join("")}</div>`
        : `<div class="emptyNote">事前準備はまだ登録されていません。</div>`;
    }
  } else {
    html += `<div class="secHead">${icon(ICONS.report, 22)}マニュアル原本<span class="secRight">ピンチで拡大</span></div><div class="docPages" id="docPages"></div>`;
    html += relatedSoonHtml();
  }
  html += `<div id="tebikiRow"></div>`; // 一番下：関係する標準施工手引書のページ（無ければ空のまま）
  box.innerHTML = html;
  renderTebikiRow(it);

  box.querySelectorAll(".checkRow").forEach((row) => bindCheckRow(row, it));
  setPrepProg(it);
  box.querySelectorAll("details[data-fold]").forEach((d) => d.addEventListener("toggle", () => setFold(d.dataset.fold, d.open)));
  if ($("memoSection")) renderMemoSection(it);
  const na = box.querySelector("[data-na]");
  if (na) na.addEventListener("click", () => toggleNa(it));
  const doneBtn = box.querySelector("[data-itemdone]");
  if (doneBtn) doneBtn.addEventListener("click", () => toggleItemDone(it));
  const toReport = box.querySelector("[data-toreport]");
  if (toReport) toReport.addEventListener("click", () => openIntake({ pid: it.cat }));
  const go = box.querySelector("[data-go]");
  if (go) go.addEventListener("click", () => switchMTab(go.dataset.go));
  box.querySelectorAll("[data-flow]").forEach((el) =>
    el.addEventListener("click", () => {
      const target = allManualItems().find((x) => x.no && x.no === el.dataset.flow);
      if (target) openItemAnywhere(target.id);
      else toast("この項目のマニュアルは見つかりませんでした");
    })
  );

  const figs = $("figStrip");
  if (figs) {
    for (const n of it.pages.slice(1)) {
      const rec2 = await dbGet("manualPages", n);
      if (!rec2) continue;
      const b = document.createElement("button");
      b.innerHTML = `<img src="${blobUrl("manual", rec2.blob)}" alt="${n}ページ">`;
      b.addEventListener("click", () => openLightbox(rec2.blob));
      figs.appendChild(b);
    }
  }
  const pages = $("docPages");
  if (pages) {
    for (const n of it.pages) {
      const rec2 = await dbGet("manualPages", n);
      if (!rec2) continue;
      const img = document.createElement("img");
      img.alt = `${it.name} ${n}ページ`;
      img.src = blobUrl("manual", rec2.blob);
      pages.appendChild(img);
    }
  }
}

// 開け閉めの状態（初めは開いている。閉じたら次も閉じたまま）
const FOLD_KEY = "genba-photo-fold";
function foldOpen(name, def = true) {
  try {
    return (JSON.parse(localStorage.getItem(FOLD_KEY) || "{}")[name] ?? def) !== false;
  } catch (e) {
    return def;
  }
}
function setFold(name, open) {
  try {
    const o = JSON.parse(localStorage.getItem(FOLD_KEY) || "{}");
    o[name] = open;
    localStorage.setItem(FOLD_KEY, JSON.stringify(o));
  } catch (e) {}
}

function lineHtml(x) {
  return `<li>${esc(x.text)}${x.added ? ` <span class="addedDate">（${esc(x.added)}追記）</span>` : ""}</li>`;
}

function othersHtml(itemId, key) {
  const o = othersMarked(itemId, key);
  if (!o.length) return "";
  const who = o.map((x) => `${x.person}さん`).slice(0, 2).join("・") + (o.length > 2 ? `ほか${o.length - 2}人` : "");
  return `<span class="otherBy">${icon(ICONS.check, 12, 3)}${esc(who)}が確認済み（${esc(fmtDate(toDateKey(new Date(o[0].at))))}）</span>`;
}
function checkRowHtml(sec, c, rec, it) {
  const key = checkKey(sec, c);
  const mark = rec.marks[key];
  const naC = isNaCheck(rec, key);
  const disabled = !currentSiteId || rec.na || naC;
  // 「写真要」のチェックには品質写真のカメラ。撮る前は灰色、撮ったら写真が出る
  let cam = "";
  if (naC) {
    cam = "";
  } else if (c.photo === "要" && !siteRecordPhotos[`${it.id}|${key}`] && photoSkipped(rec, key)) {
    cam = `<button class="checkCam skip" data-skip="1" aria-label="撮影不要を解除">撮影<br>不要</button>`;
  } else if (c.photo === "要") {
    const ph = siteRecordPhotos[`${it.id}|${key}`];
    const n = (siteRecordLists[`${it.id}|${key}`] || []).length;
    cam = ph
      ? `<button class="checkCam has" data-cam="1" aria-label="品質写真を見る（${n}枚）"><img src="${blobUrl("manual", ph.thumb)}" alt="">${n > 1 ? `<span class="camCount">${n}</span>` : ""}</button>`
      : `<button class="checkCam" data-cam="1" aria-label="品質写真を撮る"${disabled ? " disabled" : ""}>${icon(ICONS.camera, 22)}</button>`;
  }
  const meta = [
    c.photo === "要" ? `<span class="photoReq">${icon(ICONS.camera, 12)}写真要</span>` : "",
    c.added ? `<span class="addedDate">${esc(c.added)}追記</span>` : "",
    mark ? `<span class="checkBy">${esc(fmtDateTime(mark.at))}${mark.by ? " " + esc(mark.by) : ""}</span>` : "",
    !mark && !naC ? othersHtml(it.id, key) : "",
    c.photo === "要" && !siteRecordPhotos[`${it.id}|${key}`] && (rec.remotePhotos || []).includes(key) ? `<span class="remotePhoto">${icon(ICONS.camera, 12)}品質写真は別の端末にあります</span>` : "",
    c.photo === "要" && !siteRecordPhotos[`${it.id}|${key}`] && !(rec.remotePhotos || []).includes(key) && othersWithPhoto(currentSite(), it.id, key).length
      ? `<span class="remotePhoto">${icon(ICONS.camera, 12)}${esc(othersWithPhoto(currentSite(), it.id, key).slice(0, 2).join("・"))}さんが撮影済み</span>`
      : "",
  ].join("");
  return (
    `<div class="checkRow${mark ? " on" : !naC && sec === "checks" && otherHasMark(currentSite(), it.id, key) ? " byOther" : ""}${naC ? " naC" : ""}" data-key="${esc(key)}">` +
    `<button class="checkMain"${disabled ? " disabled" : ""}><span class="checkBox">${icon(ICONS.check, 16, 3)}</span>` +
    `<span class="checkText">${esc(c.text)}${naC ? `<span class="checkMeta"><span class="naCLabel">この現場では該当なし</span></span>` : meta ? `<span class="checkMeta">${meta}</span>` : ""}</span></button>` +
    // その現場に無いチェックを外すボタン（項目ごと無い時は、項目名の右の「該当なし」）
    (currentSiteId && !rec.na && sec === "checks" ? `<button class="naCheckBtn${naC ? " on" : ""}" data-nacheck="1" aria-label="${naC ? "該当なしを戻す" : "このチェックは該当なし"}">${naC ? "戻す" : "該当<br>なし"}</button>` : "") +
    cam +
    `</div>`
  );
}

// チェック記録・品質写真の鍵。マニュアルパック(schema 5〜)のチェックには固定番号 id があり "区分|#番号"、
// 古いパックは "区分|チェック文"。古い鍵は migrateCheckKeys で番号の鍵に置き換える
function checkKey(sec, c) {
  return c.id ? `${sec}|#${c.id}` : `${sec}|${c.text}`;
}

function checkDefOf(it, key) {
  const [sec, ...rest] = key.split("|");
  const text = rest.join("|");
  const list = (it.text && it.text[sec]) || [];
  return text.startsWith("#") ? list.find((c) => c.id === text.slice(1)) : list.find((c) => c.text === text);
}

// 鍵からチェック文を引く（マニュアルから消えたチェックは番号のまま）
function checkTextOf(itemId, key) {
  const it = manualMeta && manualMeta.items.find((x) => x.id === itemId);
  const def = it && checkDefOf(it, key);
  return def ? def.text : key.split("|").slice(1).join("|");
}

// 古い鍵（区分|チェック文）を番号の鍵へ。マニュアルを取り込んだ時・バックアップから戻した時に1回だけ走らせる
// （チェックだけでなく、該当なし・撮影不要・別の端末の写真の印も移す。版の印に "|2" を付けて、前の移し替えで漏れた分も移し直す）
const KEY_MIGRATED_KEY = "genba-photo-checkkey-migrated";
let keyUpgradeMap = {}; // itemId → { 古い鍵: 新しい鍵 }
let itemsWithChecks = new Set(); // チェックポイントがある項目（「済み」の印が要らない）
function buildKeyUpgradeMap() {
  const map = {};
  itemsWithChecks = new Set();
  ((manualMeta && manualMeta.items) || []).forEach((it) => {
    if (!noCheckItem(it) && it.text) itemsWithChecks.add(it.id);
    const m = {};
    ["checks", "prep"].forEach((sec) =>
      ((it.text && it.text[sec]) || []).forEach((c) => {
        if (c.id) m[`${sec}|${c.text}`] = checkKey(sec, c);
      })
    );
    map[it.id] = m;
  });
  keyUpgradeMap = map;
}
function upgradeKey(itemId, k) {
  const m = keyUpgradeMap[itemId];
  return (m && m[k]) || k;
}
// チェック記録の中の古い鍵を新しい鍵へ（同じチェックに両方ある時は、新しく付けた方を残す）。変えたら true
function upgradeRecKeys(rec) {
  const m = keyUpgradeMap[rec.itemId];
  if (!m) return false;
  let changed = false;
  ["marks", "naChecks", "noPhoto"].forEach((f) => {
    const o = rec[f];
    if (!o) return;
    Object.keys(o).forEach((k) => {
      const nk = m[k];
      if (!nk) return;
      if (!o[nk] || (o[nk].at || "") < (o[k].at || "")) o[nk] = o[k];
      delete o[k];
      changed = true;
    });
  });
  if (Array.isArray(rec.remotePhotos) && rec.remotePhotos.some((k) => m[k])) {
    rec.remotePhotos = [...new Set(rec.remotePhotos.map((k) => m[k] || k))];
    changed = true;
  }
  if (changed && rec.naChecks && rec.marks)
    Object.entries(rec.naChecks).forEach(([k, v]) => {
      if (v && !v.off && rec.marks[k] && (rec.marks[k].at || "") < (v.at || "")) delete rec.marks[k];
    });
  if (itemsWithChecks.has(rec.itemId) && rec.marks && rec.marks[ITEM_DONE_KEY]) {
    delete rec.marks[ITEM_DONE_KEY];
    changed = true;
  }
  return changed;
}
async function migrateCheckKeys(force = false) {
  if (!manualMeta) return;
  buildKeyUpgradeMap();
  const stamp = `${manualMeta.builtAt}|${manualMeta.importedAt}|2`;
  if (!force && localStorage.getItem(KEY_MIGRATED_KEY) === stamp) return;
  const map = keyUpgradeMap;
  const recs = (await dbGetAll("checks")).filter(upgradeRecKeys);
  if (recs.length) await dbPutMany("checks", recs);
  // 写真は数が多いので、全部を一度に読まずに1枚ずつ見て書き換える
  const db = await dbPromise;
  await new Promise((resolve, reject) => {
    const tx = db.transaction("photos", "readwrite");
    const req = tx.objectStore("photos").openCursor();
    req.onsuccess = () => {
      const cur = req.result;
      if (!cur) return;
      const p = cur.value;
      const nk = p.checkKey && map[p.itemId] && map[p.itemId][p.checkKey];
      if (nk) {
        p.checkKey = nk;
        cur.update(p);
      }
      cur.continue();
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  try {
    localStorage.setItem(KEY_MIGRATED_KEY, stamp);
  } catch (e) {}
}

function bindCheckRow(row, it) {
  const key = row.dataset.key;
  row.querySelector(".checkMain").addEventListener("click", () => toggleMark(it, key));
  const cam = row.querySelector("[data-cam]");
  if (cam) cam.addEventListener("click", () => onCheckCamera(it, key));
  const naBtn = row.querySelector("[data-nacheck]");
  if (naBtn)
    naBtn.addEventListener("click", async () => {
      const wasDone = itemDone(it);
      await toggleNaCheck(it, key);
      renderItemStrip(false);
      refreshCheckRow(it, key);
      toastIfCompleted(it, wasDone);
    });
  const skip = row.querySelector("[data-skip]");
  if (skip)
    skip.addEventListener("click", async () => {
      if (!confirm("「撮影不要」を解除して、品質写真を撮るようにしますか？")) return;
      await toggleNoPhoto(it, key);
      refreshCheckRow(it, key);
    });
}

// 1行だけ描き直す（全体を描き直すと画面の位置がずれるため）
function refreshCheckRow(it, key) {
  const row = [...document.querySelectorAll("#itemDetail .checkRow")].find((r) => r.dataset.key === key);
  const def = checkDefOf(it, key);
  if (!row || !def) return;
  const tmp = document.createElement("div");
  tmp.innerHTML = checkRowHtml(key.split("|")[0], def, checkRecOf(it.id), it);
  const fresh = tmp.firstElementChild;
  row.replaceWith(fresh);
  bindCheckRow(fresh, it);
  if (it.text) {
    setCheckProg(it);
    setPrepProg(it);
  }
}

// 品質写真のカメラ：未撮影なら撮る、撮影済みなら確認（撮り直し・削除）
function onCheckCamera(it, key) {
  if (!currentSiteId) {
    toast("上の「今の現場」から現場を登録すると、品質写真を撮れます");
    return;
  }
  const ph = siteRecordPhotos[`${it.id}|${key}`];
  if (!ph) {
    if (checkRecOf(it.id).na) return;
    openSheet("品質写真", (body, close) => {
      body.appendChild(
        sheetButton("撮影する", "btnPrimary btnLarge", () => {
          close();
          startRecordCamera(it, key);
        })
      );
      body.appendChild(
        sheetButton("写真から選ぶ（標準カメラで撮った写真）", "btnSecondary", () => {
          close();
          startRecordLibrary(it, key);
        })
      );
      body.appendChild(
        sheetButton("撮影不要（この現場では撮らない）", "btnSecondary", async () => {
          close();
          await toggleNoPhoto(it, key);
          refreshCheckRow(it, key);
          toast("この現場では撮影不要にしました（数から外れます）");
        })
      );
      body.appendChild(sheetButton("キャンセル", "btnSecondary", close));
    });
    return;
  }
  openRecordList(it, key);
}

// 撮影済みの品質写真：枚数と小さな一覧。押すと拡大して削除できる。撮って追加・写真から追加も
function openRecordList(it, key) {
  const mapKey = `${it.id}|${key}`;
  const list = (siteRecordLists[mapKey] || []).slice().reverse(); // 新しい順
  if (!list.length) return;
  openSheet(`品質写真（${list.length}枚）`, (body, close) => {
    const row = document.createElement("div");
    row.className = "recThumbs";
    releaseUrls("recList");
    list.forEach((p) => {
      const b = document.createElement("button");
      b.className = "recThumb";
      b.innerHTML = `<img src="${p.thumb && !p.imageRemoved ? blobUrl("recList", p.thumb) : STORED_IMG}" alt=""><span>${esc(fmtDate(p.dateKey))}</span>`;
      b.addEventListener("click", () => {
        close();
        openPhotoViewer(p.blob, [
          {
            label: "この写真を削除",
            cls: "btnDanger",
            onClick: async () => {
              if (!confirm("この品質写真を削除しますか？")) return false;
              await dbDeleteMany("photos", [p.id]);
              const rest = (siteRecordLists[mapKey] || []).filter((x) => x.id !== p.id);
              if (rest.length) {
                siteRecordLists[mapKey] = rest;
                siteRecordPhotos[mapKey] = rest[rest.length - 1];
              } else {
                delete siteRecordLists[mapKey];
                delete siteRecordPhotos[mapKey];
              }
              refreshCheckRow(it, key);
              if (currentView === "requiredView") renderRequired(true);
              toast("品質写真を削除しました");
            },
          },
        ]);
      });
      row.appendChild(b);
    });
    body.appendChild(row);
    const hint = document.createElement("div");
    hint.className = "mutedText";
    hint.textContent = "写真を押すと拡大します（削除もここから）。";
    body.appendChild(hint);
    body.appendChild(
      sheetButton("撮影して追加", "btnPrimary btnLarge", () => {
        close();
        startRecordCamera(it, key);
      })
    );
    body.appendChild(
      sheetButton("写真から追加（標準カメラで撮った写真）", "btnSecondary", () => {
        close();
        startRecordLibrary(it, key);
      })
    );
    body.appendChild(sheetButton("閉じる", "btnSecondary", close));
  });
}

async function saveRecordPhoto(file, takenAt = new Date(), target = null, quiet = false) {
  const t = target || recordTarget;
  recordTarget = null;
  try {
    const rec = await makePhotoRecord(file, t.siteId, shootProcessId, takenAt, { kind: "record", itemId: t.itemId, checkKey: t.checkKey });
    const mapKey = `${t.itemId}|${t.checkKey}`;
    // 1つのチェックに何枚でも残せる（前の写真は消さない。要らない写真は一覧から削除）
    await dbPut("photos", rec);
    let autoChecked = false;
    const shown = groupItems[currentItemIdx];
    const wasDone = shown && shown.id === t.itemId ? itemDone(shown) : true;
    if (t.siteId === currentSiteId) {
      siteRecordLists[mapKey] = (siteRecordLists[mapKey] || []).concat(rec).sort((a, b) => (a.takenAt < b.takenAt ? -1 : 1));
      siteRecordPhotos[mapKey] = siteRecordLists[mapKey][siteRecordLists[mapKey].length - 1];
      const crec = checkRecOf(t.itemId);
      if (!crec.marks[t.checkKey]) {
        crec.marks[t.checkKey] = { at: new Date().toISOString(), by: getSetting(USER_NAME_KEY) };
        await saveCheckRec(crec);
        autoChecked = true;
      }
    }
    const it = groupItems[currentItemIdx];
    if (it && it.id === t.itemId) {
      renderItemStrip(false);
      refreshCheckRow(it, t.checkKey);
    }
    if (quiet) return true;
    const n = (siteRecordLists[mapKey] || []).length;
    const cnt = n > 1 ? `（このチェックは${n}枚）` : "";
    if (autoChecked && !wasDone && it && it.id === t.itemId && itemDone(it)) toast(`品質写真を保存しました${cnt}。「${it.name}」のチェックが完了しました`);
    else toast((autoChecked ? "品質写真を保存し、チェックを付けました" : "品質写真を保存しました") + cnt);
    if (currentView === "requiredView") renderRequired(true);
    return true;
  } catch (e) {
    console.error(e);
    alert("写真を保存できませんでした。もう一度撮影してください。");
    return false;
  }
}

function flowCardHtml(label, f) {
  return (
    `<button class="flowCard" data-flow="${esc(f.no)}"><span class="flowLabel">${label}</span>` +
    `${f.no ? esc(f.no) + " " : ""}${esc(f.name)}<span class="flowWho">${esc(f.who)}</span></button>`
  );
}

// 関連資料（施工要領書など）は今後マニュアルパックに入れる予定。中身ができるまでは出さない
const RELATED_DOCS_READY = false;
function relatedSoonHtml() {
  if (!RELATED_DOCS_READY) return "";
  return (
    `<div class="secHead">${icon(ICONS.report, 22)}関連資料<span class="secRight">準備中</span></div>` +
    `<div class="soonGrid"><div class="soonCard">${icon(ICONS.report, 22)}<span><b>施工要領書</b>準備中</span></div>` +
    `<div class="soonCard">${icon(ICONS.checkSquare, 22)}<span><b>安全作業ガイド</b>準備中</span></div></div>`
  );
}

async function switchMTab(tab) {
  currentMTab = tab;
  await renderItem();
  $("itemTabs").scrollIntoView({ block: "start", behavior: "smooth" });
}

async function saveCheckRec(rec) {
  rec.updatedAt = new Date().toISOString();
  siteCheckRecs[rec.itemId] = rec;
  await dbPut("checks", rec);
  scheduleStatePush();
}

async function toggleMark(it, key) {
  if (!currentSiteId) return;
  const rec = checkRecOf(it.id);
  const wasDone = itemDone(it);
  if (rec.marks[key]) delete rec.marks[key];
  else rec.marks[key] = { at: new Date().toISOString(), by: getSetting(USER_NAME_KEY) };
  await saveCheckRec(rec);
  renderItemStrip(false);
  refreshCheckRow(it, key);
  toastIfCompleted(it, wasDone);
}

function itemDoneBoxHtml(it, rec) {
  const m = rec.marks && rec.marks[ITEM_DONE_KEY];
  const others = othersMarked(it.id, ITEM_DONE_KEY);
  const meta = m ? `${fmtDateTime(m.at)}${m.by ? ` ${esc(m.by)}` : ""}` : others.length ? `${esc(others[0].person)}さんが済みにしています` : "";
  return (
    `<div class="itemDoneBox"><div class="emptyNote">この工程にはチェックポイントがありません。終わったら「済みにする」を押してください。</div>` +
    `<button class="itemDoneBtn${m ? " on" : ""}" data-itemdone="1">${m ? `${icon(ICONS.check, 16, 3)}済み` : "済みにする"}</button>` +
    (meta ? `<div class="itemDoneMeta">${meta}</div>` : "") +
    `</div>`
  );
}
async function toggleItemDone(it) {
  if (!currentSiteId) return;
  const rec = checkRecOf(it.id);
  if (rec.marks[ITEM_DONE_KEY]) delete rec.marks[ITEM_DONE_KEY];
  else rec.marks[ITEM_DONE_KEY] = { at: new Date().toISOString(), by: getSetting(USER_NAME_KEY) };
  await saveCheckRec(rec);
  renderItemStrip(false);
  const y = window.scrollY;
  await renderItem();
  window.scrollTo(0, y);
  if (rec.marks[ITEM_DONE_KEY]) toast(`「${it.name}」を済みにしました`);
}

async function toggleNa(it) {
  const rec = checkRecOf(it.id);
  // 該当なしにする時は、付けていたチェックも外す（チェックが付いたまま灰色にならないように）
  const marked = Object.keys(rec.marks || {}).filter((k) => k !== ITEM_DONE_KEY).length;
  const doneMarked = !!(rec.marks && rec.marks[ITEM_DONE_KEY]);
  if (!rec.na && (marked || doneMarked)) {
    if (!confirm(`${marked ? `付けていたチェック ${marked}件` : "「済み」の印"}も外れます。\nこの現場では「該当なし」にしますか？`)) return;
    rec.marks = {};
  }
  rec.na = !rec.na;
  rec.naAt = new Date().toISOString();
  rec.naBy = getSetting(USER_NAME_KEY);
  await saveCheckRec(rec);
  renderItemStrip(false);
  const y = window.scrollY;
  await renderItem();
  window.scrollTo(0, y);
}

/* ---------- 気づき・疑問メモ（原本の「気づき・職人さんからの要望」欄） ---------- */
// 1つの欄を書き換えるのではなく、書くたびに1件ずつ残す（いつ・誰が・何を感じたかを後で追えるように）。
// 「疑問」は将来、会議などで答える場につなげる想定
const NOTE_TYPES = [
  { id: "question", label: "疑問", hint: "上司に答えてほしい" },
  { id: "notice", label: "気づき", hint: "共有だけ" },
  { id: "request", label: "職人さんの要望", hint: "職人さんから" },
];
let memoType = null; // 選び間違い（疑問のつもりが気づき）を防ぐため、毎回選んでもらう
let memoMode = "memo"; // "memo"＝気づき・疑問メモ、"contact"＝電話・LINEのやりとり
let memoOpenFor = null; // 「メモを書く」を開いている項目

function renderMemoSection(it) {
  const sec = $("memoSection");
  if (!sec) return;
  if (memoMode === "contact" && contactDraft && $("cSaveBtn")) readContactForm(); // 書きかけを消さないように
  const rec = checkRecOf(it.id);
  const notes = (rec.notes || []).slice().sort((a, b) => (a.at < b.at ? 1 : -1));
  const me = getSetting(USER_NAME_KEY);
  sec.innerHTML =
    `<div class="secHead">${icon(ICONS.edit || ICONS.report, 22)}気づき・疑問メモ<span class="secRight">${notes.length ? notes.length + "件" : ""}</span></div>` +
    (currentSiteId && memoOpenFor !== it.id
      ? `<div class="memoOpenRow"><button id="memoOpenBtn" class="btn btnOutline memoOpenBtn">${icon(ICONS.plus, 18)}メモを書く</button>` +
        `<button id="contactOpenBtn" class="btn btnOutline memoOpenBtn">${icon(ICONS.reply, 18)}電話・LINEのやりとりを残す</button></div>`
      : currentSiteId && memoMode === "contact"
      ? contactFormHtml()
      : currentSiteId
      ? `<div class="noteTypeLabel">種類を選んでから書いてください</div>` +
        `<div class="noteTypes">${NOTE_TYPES.map((t) => `<button class="noteType${t.id === memoType ? " active" : ""}" data-type="${t.id}"><b>${t.label}</b><small>${t.hint}</small></button>`).join("")}</div>` +
        `<textarea id="memoInput" class="sheetTextarea memoInput" placeholder="現場で気づいたこと、疑問に思ったこと、職人さんからの要望など"></textarea>` +
        (gasOn() ? `<label class="checkOpt reviseOpt"><input type="checkbox" id="memoRevise">マニュアルに反映してほしい（改訂の候補として改訂担当に届く）</label>` : "") +
        `<div class="memoBtns"><button id="memoCancelBtn" class="btn btnSecondary">やめる</button><button id="memoSaveBtn" class="btn btnPrimary memoSaveBtn" hidden>保存</button></div>`
      : `<div class="hint">上の「今の現場」から現場を登録すると、メモを残せます。</div>`) +
    `<div class="noteList">${notes
      .map(
        (n) =>
          `<div class="noteItem" data-noteid="${esc(n.id)}"><div class="noteHead"><span class="noteBadge ${n.type}">${esc(noteLabel(n))}</span>` +
          `<span class="noteMeta">${esc(fmtDateTime(n.at))}${n.by ? " " + esc(n.by) : ""}</span>` +
          (n.type === "question"
            ? `<button class="noteStatus${n.status === "resolved" ? " done" : (n.replies || []).some((r) => !r.mine) ? " replied" : ""}" data-status="${esc(n.id)}">${n.status === "resolved" ? "解決済み" : (n.replies || []).some((r) => !r.mine) ? "返信あり" : "回答待ち"}</button>`
            : "") +
          (!n.by || samePerson(n.by, me) ? `<button class="noteDel" data-del="${esc(n.id)}" aria-label="このメモを削除">${icon(ICONS.x, 16)}</button>` : "") +
          `</div>${n.type === "contact" ? contactBodyHtml(n) : `<div class="noteText">${esc(n.text)}</div>`}` +
          (n.replies || [])
            .map(
              (r) =>
                `<div class="noteReply${r.readAt ? "" : " unread"}${r.mine ? " mine" : ""}${r.oral ? " oral" : ""}"><div class="noteReplyHead">${icon(ICONS.reply, 14)}<b>${esc(r.mine ? "自分" : r.oral ? (r.from || "上司") + "さんが口頭で回答済み" : r.from || "上司")}</b>` +
                `<span>${esc(fmtDateTime(r.at))}</span>${r.readAt ? "" : '<span class="newMark">新着</span>'}</div>` +
                (r.oral ? (r.oralNote ? `<div class="noteText">${esc(r.oralNote)}</div>` : "") : `<div class="noteText">${esc(r.text)}</div>`) +
                `</div>`
            )
            .join("") +
          answerMemoHtml(n) +
          // 書き足す：見出しに入れると狭くて折り返すので、メモの下に置く
          (n.type !== "notice" || (n.replies || []).length ? `<div class="noteFoot"><button class="noteMore" data-more="${esc(n.id)}">${icon(ICONS.reply, 14)}書き足す</button></div>` : "") +
          `</div>`
      )
      .join("")}</div>`;
  sec.querySelectorAll(".noteType").forEach((b) =>
    b.addEventListener("click", () => {
      memoType = b.dataset.type;
      sec.querySelectorAll(".noteType").forEach((x) => x.classList.toggle("active", x === b));
      sec.querySelector(".noteTypes").classList.remove("need");
    })
  );
  const openBtn = $("memoOpenBtn");
  if (openBtn)
    openBtn.addEventListener("click", () => {
      memoOpenFor = it.id;
      memoMode = "memo";
      memoType = null;
      renderMemoSection(it);
      $("memoInput").focus();
    });
  const cOpen = $("contactOpenBtn");
  if (cOpen)
    cOpen.addEventListener("click", () => {
      memoOpenFor = it.id;
      memoMode = "contact";
      contactDraft = newContactDraft();
      renderMemoSection(it);
      $("cWho").focus();
    });
  if (memoOpenFor === it.id && memoMode === "contact" && $("cSaveBtn")) bindContactForm(it);
  sec.querySelectorAll("[data-resolve]").forEach((b) => b.addEventListener("click", () => resolveContact(it, b.dataset.resolve)));
  sec.querySelectorAll("[data-more]").forEach((b) => b.addEventListener("click", () => addNoteFollowup(it, b.dataset.more)));
  sec.querySelectorAll("[data-ansmemo]").forEach((b) => b.addEventListener("click", () => openAnswerMemo(it, b.dataset.ansmemo)));
  sec.querySelectorAll("[data-anskip]").forEach((b) => b.addEventListener("click", () => skipAnswerMemo(it, b.dataset.anskip)));
  fillContactPhotos(sec);
  const cancel = $("memoCancelBtn");
  if (cancel)
    cancel.addEventListener("click", () => {
      const typed = memoMode === "contact" ? ($("cText").value.trim() || $("cResult").value.trim()) : $("memoInput").value.trim();
      if (typed && !confirm("書きかけを消しますか？")) return;
      memoOpenFor = null;
      contactDraft = null;
      renderMemoSection(it);
    });
  const save = $("memoSaveBtn");
  if (save) {
    save.addEventListener("click", () => saveMemo(it));
    $("memoInput").addEventListener("input", (e) => (save.hidden = !e.target.value.trim()));
  }
  sec.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => deleteMemo(it, b.dataset.del)));
  sec.querySelectorAll("[data-status]").forEach((b) => b.addEventListener("click", () => toggleNoteStatus(it, b.dataset.status)));
  // 表示した返信は既読にする（「新着」の印は今回の表示までは残す）
  const unread = (rec.notes || []).flatMap((n) => (n.replies || []).filter((r) => !r.readAt));
  if (unread.length) {
    const now = new Date().toISOString();
    unread.forEach((r) => (r.readAt = now));
    saveCheckRec(rec);
  }
}

/* ---------- 電話・LINEのやりとりの記録（note.type = "contact"） ----------
   その場では電話やLINEで解決するので、ここは「後から見返せるように残す」場所。
   note.contact = { who, side: "社内"|"業者", via: "電話"|"LINE"|"その場", result, pending, inLine, photoIds, resolvedAt } */
const CONTACT_HISTORY_KEY = "genba-photo-contact-history";
const CONTACT_VIAS = ["電話", "LINE", "その場"];
function contactHistory() {
  try {
    return JSON.parse(localStorage.getItem(CONTACT_HISTORY_KEY) || "[]");
  } catch (e) {
    return [];
  }
}
function addContactHistory(who, side) {
  const list = [{ who, side }, ...contactHistory().filter((x) => x.who !== who)].slice(0, 20);
  try {
    localStorage.setItem(CONTACT_HISTORY_KEY, JSON.stringify(list));
  } catch (e) {}
}
let contactDraft = null;
function newContactDraft() {
  const last = contactHistory()[0];
  return { who: "", side: last ? last.side : "社内", via: "電話", text: "", result: "", pending: false, inLine: false, photoIds: [] };
}
function noteLabel(n) {
  if (n.type === "contact") return "やりとり";
  return (NOTE_TYPES.find((t) => t.id === n.type) || NOTE_TYPES[0]).label;
}
function contactFormHtml() {
  const d = contactDraft;
  const seg = (name, list, cur) => `<div class="cSeg">${list.map((v) => `<button type="button" class="${v === cur ? "on" : ""}" data-${name}="${esc(v)}">${esc(v)}</button>`).join("")}</div>`;
  const hist = contactHistory().slice(0, 8);
  return (
    `<div class="contactForm">` +
    `<div class="cLabel">相手</div>${seg("side", ["社内", "業者"], d.side)}` +
    `<input id="cWho" class="input" placeholder="${d.side === "業者" ? "会社名・担当者（例：〇〇建材 田中さん）" : "名前・役職（例：課長、山田さん）"}" value="${esc(d.who)}">` +
    (hist.length ? `<div class="cChips">${hist.map((h) => `<button type="button" class="cChip" data-who="${esc(h.who)}" data-whoside="${esc(h.side)}">${esc(h.who)}</button>`).join("")}</div>` : "") +
    `<div class="cLabel">方法</div>${seg("via", CONTACT_VIAS, d.via)}` +
    `<div class="cLabel">${d.side === "業者" ? "頼んだこと・聞いたこと" : "聞いたこと"}</div>` +
    `<textarea id="cText" class="sheetTextarea memoInput" placeholder="1行でOK（例：サッシ上部の防水テープの重ね方）。キーボードのマイクで話しても入れられます">${esc(d.text)}</textarea>` +
    `<div class="cLabel">${d.side === "業者" ? "結果・返事" : "答え"}</div>` +
    `<textarea id="cResult" class="sheetTextarea memoInput" placeholder="${d.side === "業者" ? "例：明日の午前中に納品と回答" : "例：上から下へ重ねる。写真の通りでOK"}"${d.pending ? " disabled" : ""}>${esc(d.result)}</textarea>` +
    `<label class="checkOpt"><input type="checkbox" id="cPending"${d.pending ? " checked" : ""}>返事待ち（ホームの「やること」に出します）</label>` +
    `<div class="cLabel">写真（任意）</div>` +
    `<label class="checkOpt"><input type="checkbox" id="cInLine"${d.inLine ? " checked" : ""}>写真はLINEにある（日付を手がかりにLINEで探せます）</label>` +
    `<button type="button" id="cPickPh" class="btn btnOutline">${icon(ICONS.photo || ICONS.camera, 18)}アプリの写真から選ぶ${d.photoIds.length ? `（${d.photoIds.length}枚）` : ""}</button>` +
    `<div class="memoBtns"><button id="memoCancelBtn" class="btn btnSecondary">やめる</button><button id="cSaveBtn" class="btn btnPrimary">残す</button></div>` +
    `</div>`
  );
}
function readContactForm() {
  const d = contactDraft;
  d.who = $("cWho").value.trim();
  d.text = $("cText").value.trim();
  d.result = $("cResult").value.trim();
  d.pending = $("cPending").checked;
  d.inLine = $("cInLine").checked;
}
function bindContactForm(it) {
  const sec = $("memoSection");
  const rerender = () => {
    readContactForm();
    renderMemoSection(it);
  };
  sec.querySelectorAll("[data-side]").forEach((b) => b.addEventListener("click", () => (readContactForm(), (contactDraft.side = b.dataset.side), renderMemoSection(it))));
  sec.querySelectorAll("[data-via]").forEach((b) => b.addEventListener("click", () => (readContactForm(), (contactDraft.via = b.dataset.via), renderMemoSection(it))));
  sec.querySelectorAll("[data-who]").forEach((b) =>
    b.addEventListener("click", () => {
      readContactForm();
      contactDraft.who = b.dataset.who;
      contactDraft.side = b.dataset.whoside || contactDraft.side;
      renderMemoSection(it);
    })
  );
  $("cPending").addEventListener("change", rerender);
  $("cPickPh").addEventListener("click", () => {
    readContactForm();
    pickAppPhotos(it);
  });
  $("cSaveBtn").addEventListener("click", () => saveContact(it));
}
// その現場のアプリの写真から選ぶ（コピーせず、写真の番号だけを持つ）
async function pickAppPhotos(it) {
  const photos = (await getSitePhotos(currentSiteId)).filter((p) => !p.imageRemoved).sort((a, b) => (a.takenAt < b.takenAt ? 1 : -1)).slice(0, 60);
  const picked = new Set(contactDraft.photoIds);
  releaseUrls("cpick");
  openSheet("アプリの写真から選ぶ", (body, close) => {
    if (!photos.length) {
      body.innerHTML = `<div class="mutedText">この現場の写真はまだありません。</div>`;
      body.appendChild(sheetButton("閉じる", "btnGhost", close));
      return;
    }
    const grid = document.createElement("div");
    grid.className = "cPickGrid";
    photos.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cPick" + (picked.has(p.id) ? " on" : "");
      b.innerHTML = `<img src="${blobUrl("cpick", p.thumb)}" alt=""><span class="cPickMark">${icon(ICONS.check, 14, 3)}</span>`;
      b.addEventListener("click", () => {
        if (picked.has(p.id)) picked.delete(p.id);
        else if (picked.size >= 4) return toast("写真は4枚までです");
        else picked.add(p.id);
        b.classList.toggle("on", picked.has(p.id));
      });
      grid.appendChild(b);
    });
    body.appendChild(grid);
    body.appendChild(
      sheetButton("これにする", "btnPrimary btnLarge", () => {
        contactDraft.photoIds = [...picked];
        close();
        renderMemoSection(it);
      })
    );
    body.appendChild(sheetButton("やめる", "btnGhost", close));
  });
}
async function saveContact(it) {
  readContactForm();
  const d = contactDraft;
  if (!d.text) {
    toast("聞いたこと・頼んだことを入れてください");
    return $("cText").focus();
  }
  if (!d.who) {
    toast("相手を入れてください");
    return $("cWho").focus();
  }
  const rec = checkRecOf(it.id);
  rec.notes = rec.notes || [];
  const now = new Date().toISOString();
  rec.notes.push({
    id: newId(),
    type: "contact",
    text: d.text,
    at: now,
    by: getSetting(USER_NAME_KEY),
    contact: { who: d.who, side: d.side, via: d.via, result: d.pending ? "" : d.result, pending: d.pending, inLine: d.inLine, photoIds: d.photoIds, resolvedAt: d.pending ? "" : now },
  });
  await saveCheckRec(rec);
  sendNoteToGas(it, rec.notes[rec.notes.length - 1]);
  addContactHistory(d.who, d.side);
  contactDraft = null;
  memoOpenFor = null;
  renderMemoSection(it);
  toast(d.pending ? "やりとりを残しました（返事待ちはホームの「やること」に出ます）" : "やりとりを残しました");
}
// 返事が来た時：結果を書いて「返事待ち」を外す
function resolveContact(it, id) {
  const rec = checkRecOf(it.id);
  const n = (rec.notes || []).find((x) => x.id === id);
  if (!n || !n.contact) return;
  openSheet("返事が来た", (body, close) => {
    const ta = document.createElement("textarea");
    ta.className = "sheetTextarea";
    ta.placeholder = "結果・返事（例：明日の午前中に納品）";
    body.appendChild(ta);
    body.appendChild(
      sheetButton("残す", "btnPrimary btnLarge", async () => {
        const rec = checkRecOf(it.id);
        const n = (rec.notes || []).find((x) => x.id === id);
        if (!n || !n.contact) return close();
        n.contact.result = ta.value.trim();
        n.contact.pending = false;
        n.contact.resolvedAt = new Date().toISOString();
        n.updatedAt = n.contact.resolvedAt;
        await saveCheckRec(rec);
        sendNoteToGas(it, n);
        close();
        renderMemoSection(it);
        toast("返事を残しました");
      })
    );
    body.appendChild(sheetButton("やめる", "btnGhost", close));
    setTimeout(() => ta.focus(), 300);
  });
}
function contactBodyHtml(n) {
  const c = n.contact || {};
  return (
    `<div class="cMeta">${esc(c.via || "")}・${esc(c.who || "")}${c.side === "業者" ? "（業者）" : ""}</div>` +
    `<div class="noteText">${esc(n.text)}</div>` +
    (c.pending
      ? `<div class="cWait"><span>返事待ち</span><button class="miniBtn" data-resolve="${esc(n.id)}">返事が来た</button></div>`
      : c.result
      ? `<div class="noteReply"><div class="noteReplyHead">${icon(ICONS.reply, 14)}<b>${esc(c.who || "")}</b>${c.resolvedAt ? `<span>${esc(fmtDateTime(c.resolvedAt))}</span>` : ""}</div><div class="noteText">${esc(c.result)}</div></div>`
      : "") +
    (c.inLine ? `<div class="cPhotoNote">${icon(ICONS.camera, 14)}写真はLINEにあり（${esc(fmtDate(toDateKey(new Date(n.at))))}）</div>` : "") +
    ((c.photoIds || []).length ? `<div class="cThumbs">${c.photoIds.map((pid) => `<img data-cph="${esc(pid)}" alt="">`).join("")}</div>` : "")
  );
}
// アプリの写真を指している時は、後から小さな写真を入れる
async function fillContactPhotos(sec) {
  const imgs = [...sec.querySelectorAll("[data-cph]")];
  if (!imgs.length) return;
  releaseUrls("cthumb");
  for (const img of imgs) {
    const p = await dbGet("photos", img.dataset.cph);
    if (!p) {
      img.replaceWith(Object.assign(document.createElement("span"), { className: "mutedText", textContent: "（写真は消されています）" }));
      continue;
    }
    img.src = blobUrl("cthumb", p.thumb);
    img.addEventListener("click", async () => {
      const full = await dbGet("photos", p.id);
      openPhotoViewer(full && full.blob);
    });
  }
}
// 返事待ちのやりとり（全現場）。ホームの「やること」に出す
function pendingContacts(sums) {
  return sums
    .flatMap((x) => Object.values(x.recs || {}).flatMap((r) => (r.notes || []).filter((n) => n.type === "contact" && n.contact && n.contact.pending).map((n) => ({ site: x.site, rec: r, n }))))
    .sort((a, b) => (a.n.at < b.n.at ? -1 : 1));
}

async function saveMemo(it) {
  const text = $("memoInput").value.trim();
  if (!text) {
    toast("メモの内容を入力してください");
    $("memoInput").focus();
    return;
  }
  if (!memoType) {
    toast("「疑問」「気づき」「職人さんの要望」のどれかを選んでください");
    const box = $("memoSection").querySelector(".noteTypes");
    box.classList.remove("need");
    void box.offsetWidth;
    box.classList.add("need");
    return;
  }
  const rec = checkRecOf(it.id);
  rec.notes = rec.notes || [];
  const note = { id: newId(), type: memoType, text, at: new Date().toISOString(), by: getSetting(USER_NAME_KEY) };
  if (memoType === "question") note.status = "open";
  rec.notes.push(note);
  await saveCheckRec(rec);
  sendNoteToGas(it, note);
  if ($("memoRevise") && $("memoRevise").checked) {
    gasCall({ action: "reviseAdd", note: notePayload(it, note) })
      .then(() => toast("マニュアル改訂の候補として届けました"))
      .catch(() => toast("改訂の候補に届けられませんでした（メモは残っています）"));
  }
  memoType = null;
  memoOpenFor = null;
  renderMemoSection(it);
  toast(note.type === "question" ? "疑問として残しました（報告で上司に届きます）" : "メモを残しました");
}

/* ---------- 打合せの宿題（現場ナビ 見守りの「班の打合せ」で上司が書いた genba-task） ----------
   返信と同じ「返信／自分の名前」フォルダに届き、返信と一緒に取り込む。現場ごとに site.tasks に置き、済んだら報告の tasks_done で上司に返す */
function normPersonName(s) {
  return String(s || "").normalize("NFKC").replace(/\s/g, "");
}
// 同じ人か（苗字とフルネームが混ざるので、頭が同じなら同じ人とみなす）
function samePerson(a, b) {
  const x = normPersonName(a);
  const y = normPersonName(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const first = (s) => String(s || "").normalize("NFKC").trim().split(/\s+/)[0];
  const sp = (s) => /\s/.test(String(s || "").normalize("NFKC").trim());
  if (first(a) === first(b) && sp(a) !== sp(b)) return true; // 「木村 考宏」と「木村」（片方が苗字だけの時）。「木村 考宏」と「木村 太郎」は別の人
  const [short, long] = x.length < y.length ? [x, y] : [y, x];
  return long.startsWith(short) && long.length - short.length >= 2; // 「木村考宏」と「木村」（名前が2文字以上の時だけ）
}
async function importTasks(tasks) {
  const all = await getSites();
  const me = normPersonName(getSetting(USER_NAME_KEY));
  const changed = new Set();
  let added = 0;
  tasks.forEach((x) => {
    const s =
      all.find((y) => y.id === x.site_id) ||
      all.find((y) => x.kouji_no && normKoujiNo(y.koujiNo) === normKoujiNo(x.kouji_no) && (!x.to || samePerson(x.to, me)));
    if (!s) return;
    s.tasks = s.tasks || [];
    const v = { id: x.id, text: x.text || "", due: x.due || "", process_no: x.process_no || null, process: x.process || "", from: x.from || "", at: x.at || "", week: x.week || "", status: x.status || "open" };
    const cur = s.tasks.find((t) => t.id === x.id);
    if (cur) {
      if (cur.text !== v.text || cur.due !== v.due || cur.status !== v.status || cur.process_no !== v.process_no) {
        Object.assign(cur, v);
        changed.add(s);
      }
    } else if (v.status !== "cancelled") {
      s.tasks.push({ ...v, doneAt: null });
      changed.add(s);
      added++;
    }
  });
  for (const s of changed) await dbPut("sites", s);
  if (changed.size) await refreshSites();
  return added;
}
function openTasks(sites) {
  return sites
    .flatMap((s) => (s.tasks || []).filter((t) => t.status !== "cancelled" && !t.doneAt).map((t) => ({ s, t })))
    .sort((a, b) => ((a.t.due || "9999") < (b.t.due || "9999") ? -1 : (a.t.due || "9999") > (b.t.due || "9999") ? 1 : a.t.at < b.t.at ? -1 : 1));
}
function taskDueHtml(t) {
  if (!t.due) return "期限なし";
  return t.due < todayKey() ? `<span class="em">期限切れ</span>（${fmtDate(t.due)}まで）` : `${fmtDate(t.due)}まで`;
}
function openTaskSheet(site, t) {
  openSheet("打合せの宿題", (body, close) => {
    const box = document.createElement("div");
    box.className = "summaryBox";
    box.innerHTML =
      `<b>${esc(t.text)}</b><br>現場：${esc(site.name)}<br>期限：${taskDueHtml(t)}` +
      (t.process ? `<br>工程：${esc(t.process)}` : "") +
      `<br><span class="mutedText">${esc(t.from || "上司")}より（${t.week ? fmtDate(t.week) + "〜の週の打合せ" : ""}）</span>`;
    body.appendChild(box);
    body.appendChild(
      sheetButton(t.doneAt ? "まだにする" : "済にする", "btnPrimary btnLarge", async () => {
        t.doneAt = t.doneAt ? null : new Date().toISOString();
        await dbPut("sites", site);
        await refreshSites();
        close();
        rerenderCurrentView();
        if (!t.doneAt) return toast("宿題をまだに戻しました");
        toastAction("宿題を済にしました（次の報告で上司に届きます）", "元に戻す", async () => {
          t.doneAt = null;
          await dbPut("sites", site);
          await refreshSites();
          rerenderCurrentView();
          toast("宿題をまだに戻しました");
        });
      })
    );
    if (t.process_no) {
      const pid = `p${String(t.process_no).padStart(2, "0")}`;
      body.appendChild(
        sheetButton("この工程のマニュアルを開く", "btnOutline", async () => {
          close();
          if (site.id !== currentSiteId) await setCurrentSite(site.id);
          const it = allManualItems().find((x) => x.cat === pid);
          currentMTab = "check";
          showView("groupView");
          await openGroup(groupOfProcess(pid).id, it && it.id);
        })
      );
    }
    body.appendChild(sheetButton("閉じる", "btnGhost", close));
  });
}
function openTaskList(sites) {
  openSheet("打合せの宿題", (body, close) => {
    openTasks(sites).forEach(({ s, t }) => {
      const b = document.createElement("button");
      b.className = "dashRow";
      b.innerHTML = `<span class="dashIcon green">${icon(ICONS.checkSquare, 22)}</span><span class="dashRowText">${esc(t.text)}<small>${sites.length > 1 ? esc(s.name) + "・" : ""}${taskDueHtml(t)}</small></span><span class="chev">${icon(ICONS.chevron, 18)}</span>`;
      b.addEventListener("click", () => {
        close();
        setTimeout(() => openTaskSheet(s, t), 250);
      });
      body.appendChild(b);
    });
    body.appendChild(sheetButton("閉じる", "btnGhost", close));
  });
}

/* ---------- 上司とのやりとり（GAS の窓口。文字だけを、週の報告を待たずにすぐ届ける） ----------
   合言葉（人ごと）は設定で各自が入れる（コードには書かない）。送れなかった分は端末に貯めて、つながったら送る。
   届くもの：上司からの返信（reply）・打合せの宿題（task）。送るもの：疑問・やりとり（note）・書き足し（reply） */
const GAS_URL = "https://script.google.com/macros/s/AKfycbwaj8aDwI3wsIcq58YksGB9JImyknVyio7b24v3QKjCKO5yGKIXlJshIa39G2VLYhehPw/exec";
const GAS_TOKEN_KEY = "genba-photo-gas-token";
const GAS_CURSOR_KEY = "genba-photo-gas-cursor";
const GAS_OUTBOX_KEY = "genba-photo-gas-outbox";
function gasOn() {
  return !!getSetting(GAS_TOKEN_KEY);
}
async function gasCall(body, timeoutMs = 25000) {
  // 電波が弱くて返ってこない時に止まったままにならないよう、25秒で打ち切る
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  let j;
  try {
    const res = await fetch(GAS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...body, token: getSetting(GAS_TOKEN_KEY) }), signal: ctl.signal });
    j = await res.json();
  } finally {
    clearTimeout(timer);
  }
  if (!j.ok) throw new Error(j.error || "error");
  return j;
}
function gasOutbox() {
  try {
    return JSON.parse(localStorage.getItem(GAS_OUTBOX_KEY) || "[]");
  } catch (e) {
    return [];
  }
}
function setGasOutbox(list) {
  try {
    localStorage.setItem(GAS_OUTBOX_KEY, JSON.stringify(list));
  } catch (e) {}
}
function enqueueGas(msg) {
  if (!gasOn()) return;
  // 同じメモを続けて直した時は、新しい方だけ送る
  setGasOutbox([...gasOutbox().filter((m) => !(m.kind === msg.kind && m.id === msg.id)), msg]);
  flushGas();
}
let gasFlushing = false;
async function flushGas() {
  if (!gasOn() || gasFlushing || (navigator.onLine === false)) return;
  const box = gasOutbox();
  if (!box.length) return;
  gasFlushing = true;
  try {
    for (let i = 0; i < box.length; i += 20) {
      const part = box.slice(i, i + 20);
      const j = await gasCall({ action: "postMany", msgs: part });
      const results = j.results || part.map((m) => ({ kind: m.kind, id: m.id, ok: true }));
      const key = (m) => m.kind + "|" + m.id;
      const okKeys = new Set(results.filter((r) => r.ok).map(key));
      const ngKeys = new Set(results.filter((r) => !r.ok).map(key));
      const sentVer = new Map(part.map((m) => [key(m), m.ver]));
      let dropped = 0;
      setGasOutbox(
        gasOutbox()
          .filter((m) => !(okKeys.has(key(m)) && sentVer.get(key(m)) === m.ver)) // 送った版が届いた（送信中に直した新しい版は残す）
          .map((m) => (ngKeys.has(key(m)) && sentVer.get(key(m)) === m.ver ? { ...m, tries: (m.tries || 0) + 1 } : m))
          .filter((m) => ((m.tries || 0) >= 5 ? (dropped++, false) : true))
      );
      if (dropped) toast(`送れないやりとりが${dropped}件ありました（中身が大きすぎる等）。上司に直接伝えてください`);
    }
  } catch (e) {
    console.warn("やりとりを送れませんでした（あとで送り直します）", e);
  } finally {
    gasFlushing = false;
  }
}
// 疑問・やりとりを上司に送る形
function notePayload(it, n, extra = {}) {
  const site = currentSite() || {};
  const c = n.contact;
  return {
    note_id: n.id,
    site_id: site.id || "",
    kouji_no: site.koujiNo || "",
    site: site.name || "",
    item_id: it.id,
    item_no: it.no || "",
    item: it.name,
    process: processOf(it.cat).name,
    type: noteLabel(n),
    type_id: n.type,
    status: n.type === "question" ? n.status || "open" : n.type === "contact" ? (c && c.pending ? "waiting" : "resolved") : "",
    resolved_at: n.resolvedAt || "",
    resolved_by: n.resolvedBy || "",
    text: n.text,
    at: n.at,
    by: n.by || getSetting(USER_NAME_KEY),
    sender: getSetting(USER_NAME_KEY),
    sender_id: deviceId(),
    updated_at: n.updatedAt || n.at,
    contact: n.type === "contact" && c ? { who: c.who, side: c.side, via: c.via, result: c.result || "", pending: !!c.pending, in_line: !!c.inLine, photo_ids: c.photoIds || [], resolved_at: c.resolvedAt || "" } : null,
    ...extra,
  };
}
function sendNoteToGas(it, n, extra) {
  enqueueGas({ kind: "note", id: n.id, thread: n.id, ver: new Date().toISOString(), payload: notePayload(it, n, extra) });
}
// 上司からの返信・宿題を受け取る
let gasSyncing = false;
async function syncGas(manual = false) {
  if (!gasOn() || gasSyncing) return;
  gasSyncing = true;
  const me = normPersonName(getSetting(USER_NAME_KEY));
  let replies = 0;
  let tasks = 0;
  // v90：自分の名前で届いた上司の返信・宿題を取り込むようにしたので、1回だけ最初から読み直す（同じ id は二重に入らない）
  if (getSetting("genba-photo-gas-reread90") !== "1") {
    setSetting(GAS_CURSOR_KEY, "0");
    setSetting("genba-photo-gas-reread90", "1");
  }
  try {
    await flushGas();
    for (let round = 0; round < 10; round++) {
      const since = Number(getSetting(GAS_CURSOR_KEY) || 0);
      const j = await gasCall({ action: "sync", since });
      if (j.reset) {
        setSetting(GAS_CURSOR_KEY, "0"); // 窓口のシートが作り直された時は最初から
        continue;
      }
      const msgs = j.messages || [];
      // 自分が書いたものは飛ばす。ただし上司として書いた返信・宿題は取り込む（上司が自分の現場も持ち、同じ合言葉で両方使う時）
      const fromOthers = msgs.filter((m) => !samePerson(m.from, me) || m.kind === "task" || (m.kind === "reply" && m.payload && m.payload.from_role === "上司"));
      // 返信：元の疑問（この端末にあるメモ）に付ける
      const reps = fromOthers.filter((m) => m.kind === "reply");
      if (reps.length) {
        // 今の現場の分は、画面が持っているメモに直接付ける（別のコピーに付けて、画面側の保存で上書きされないように）
        const recs = (await dbGetAll("checks")).map((r) => (r.siteId === currentSiteId && siteCheckRecs[r.itemId] ? siteCheckRecs[r.itemId] : r));
        const byNote = new Map();
        recs.forEach((r) => (r.notes || []).forEach((n) => byNote.set(n.id, { r, n })));
        const changed = new Set();
        reps.forEach((m) => {
          const hit = byNote.get(m.thread);
          if (!hit) return;
          hit.n.replies = hit.n.replies || [];
          if (hit.n.replies.some((y) => y.id === m.id)) return;
          const self = samePerson(m.from, me); // 上司として自分で返したものは、もう見ているので新着にしない
          const oralRp = !!(m.payload && m.payload.oral && m.payload.from_role === "上司"); // 口頭で答えた印（見守りの「口頭で回答済み」）
          hit.n.replies.push({ id: m.id, from: m.from, text: (m.payload && m.payload.text) || "", at: m.at, readAt: self ? new Date().toISOString() : null, ...(oralRp ? { oral: true, oralNote: String(m.payload.oral_note || "") } : {}) });
          hit.n.replies.sort((p, q) => (p.at < q.at ? -1 : 1));
          changed.add(hit.r);
          if (!self) replies++;
        });
        if (changed.size) await dbPutMany("checks", [...changed]);
      }
      // 宿題：返信の取り込みと同じ形
      const ts = fromOthers.filter((m) => m.kind === "task").map((m) => m.payload).filter((x) => x && x.id);
      if (ts.length) tasks += await importTasks(ts);
      setSetting(GAS_CURSOR_KEY, String(j.cursor || since));
      if (!j.more) break;
    }
    if (replies || tasks) {
      toast(`上司から${[replies ? `返信 ${replies}件` : "", tasks ? `宿題 ${tasks}件` : ""].filter(Boolean).join("・")}が届きました`);
      const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "") || !$("sheet").hidden;
      if (!typing) {
        await loadSiteChecks();
        rerenderCurrentView();
      }
    } else if (manual) toast("新しい返信・宿題はありません");
    $("gasStatus") && ($("gasStatus").textContent = `最後に受け取った時刻：${fmtDateTime(new Date().toISOString())}`);
  } catch (e) {
    console.warn(e);
    if (manual) toast(e.message === "unauthorized" ? "合言葉が違うか、止められています" : "つながりませんでした（電波を確かめてください）");
  } finally {
    gasSyncing = false;
  }
}
/* ---------- 質問・改善要望（使い方・設定の「質問・要望を送る」）----------
   合言葉のある人は GAS へ（feedback シートに残り、木村にメールで届く）。無い人はメールの作成画面を開く */
const FEEDBACK_MAIL = "t-kimura@kk35.jp";
function openFeedback() {
  openSheet("質問・要望を送る", (body, close) => {
    const sel = document.createElement("select");
    sel.className = "sheetInput";
    ["質問", "要望", "不具合", "その他"].forEach((k) => sel.add(new Option(k, k)));
    const ta = document.createElement("textarea");
    ta.className = "sheetTextarea";
    ta.placeholder = "分からないこと、こうしてほしいこと、うまく動かないことを書いてください（どの画面で・何をしたら、も書いてもらえると助かります）";
    const info = document.createElement("div");
    info.className = "mutedText";
    info.textContent = gasOn() ? "木村に届きます。返事は電話か、アプリの「やること」で返します。" : "合言葉が入っていないので、メールの作成画面が開きます。そのまま送ってください。";
    body.append(sel, ta, info);
    body.appendChild(
      sheetButton("送る", "btnPrimary btnLarge", async (e) => {
        const text = ta.value.trim();
        if (!text) return ta.focus();
        const me = getSetting(USER_NAME_KEY) || "（名前未登録）";
        if (!gasOn()) {
          const subj = `[現場ナビ] ${sel.value}：${me}`;
          location.href = `mailto:${FEEDBACK_MAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(`${text}\n\n---\n現場ナビ ver.${APP_VERSION}`)}`;
          return close();
        }
        e.target.disabled = true;
        try {
          await gasCall({ action: "feedback", kind: sel.value, text, app: "navi", app_version: String(APP_VERSION) });
          close();
          toast("送りました。ありがとうございます");
        } catch (err) {
          e.target.disabled = false;
          toast(err.message === "unauthorized" ? "合言葉が違うか、止められています" : "送れませんでした（電波を確かめて、もう一度）");
        }
      })
    );
    body.appendChild(sheetButton("やめる", "btnGhost", close));
    setTimeout(() => ta.focus(), 300);
  });
}
/* ---------- 口頭で答えてもらった疑問の「答えのメモ」（2026-11-18） ----------
   上司が見守りで「口頭で回答済み」を押すと、疑問に oral の返信が付く（r.oral）。監督は、その答えを自分の言葉でメモしておく。
   メモは自分だけのもの：上司の見守りには出さない（週の報告 JSON にも入れない）。GAS の別シート「答えのメモ」にだけ足していく。
   n.answerMemos = [{ ver, text, at }]（直したら新しい版を足す。消さない）／ n.answerMemoSkip = { at }（「今回はメモしない」） */
function hasOralReply(n) {
  return n.type === "question" && (n.replies || []).some((r) => r.oral && !r.mine);
}
// 答えのメモ待ち＝口頭の返信が来ていて、メモも「今回はメモしない」も選んでいない疑問（閉じるだけでは減らない）
function isOralMemoPending(n) {
  return hasOralReply(n) && !(n.answerMemos || []).length && !n.answerMemoSkip;
}
function answerMemoHtml(n) {
  if (!hasOralReply(n)) return "";
  const memos = n.answerMemos || [];
  const last = memos[memos.length - 1];
  if (last) {
    return (
      `<div class="ansMemo done"><div class="ansMemoHead">${icon(ICONS.edit || ICONS.report, 14)}<b>答えのメモ</b><span>${memos.length > 1 ? "版" + last.ver + "・" : ""}${esc(fmtDateTime(last.at))}</span></div>` +
      `<div class="noteText">${esc(last.text)}</div>` +
      `<div class="ansMemoFoot"><span class="ansMemoPrivate">自分だけに見えます（上司の見守りには出ません）</span><button class="noteMore" data-ansmemo="${esc(n.id)}">${icon(ICONS.edit || ICONS.reply, 14)}直す</button></div></div>`
    );
  }
  return (
    `<div class="ansMemo need"><div class="ansMemoHead">${icon(ICONS.edit || ICONS.report, 14)}<b>口頭で聞いた答えをメモしておきましょう</b></div>` +
    `<div class="mutedText">自分が理解した答えを書きます。自分だけに見えます（上司の見守りには出ません）</div>` +
    `<div class="ansMemoBtns"><button class="btn btnPrimary ansMemoBtn" data-ansmemo="${esc(n.id)}">答えをメモする</button>` +
    (n.answerMemoSkip ? `<span class="ansMemoSkipped">今回はメモしない（選択済み）</span>` : `<button class="btn btnOutline ansMemoBtn" data-anskip="${esc(n.id)}">今回はメモしない</button>`) +
    `</div></div>`
  );
}
// GAS に残す形（後で現場カルテ・振り返り会に写せるように、1件でそろうようにする）
function answerMemoPayload(it, n, state, memo) {
  const site = currentSite() || {};
  return {
    note_id: n.id,
    state, // "memo"＝答えのメモ／"skip"＝今回はメモしない
    ver: memo ? memo.ver : 0,
    memo: memo ? memo.text : "",
    memo_at: memo ? memo.at : "",
    at: new Date().toISOString(),
    by: getSetting(USER_NAME_KEY) || n.by || "",
    site_id: site.id || "",
    kouji_no: site.koujiNo || "",
    site: site.name || "",
    process: processOf(it.cat).name,
    item_id: it.id,
    item_no: it.no || "",
    item: it.name,
    question: n.text,
    boss_answers: (n.replies || [])
      .filter((r) => !r.mine)
      .map((r) => ({ from: r.from || "", at: r.at, source: r.oral ? "口頭（上司の一言）" : "アプリの返信", oral: !!r.oral, text: r.oral ? r.oralNote || "" : r.text })),
    manual_version: manualMeta ? manualMeta.version : "",
    app_version: APP_VERSION,
  };
}
function openAnswerMemo(it, id) {
  const rec0 = checkRecOf(it.id);
  const n0 = (rec0.notes || []).find((x) => x.id === id);
  if (!n0) return;
  const last0 = (n0.answerMemos || []).slice(-1)[0];
  openSheet(last0 ? "答えのメモを直す" : "答えをメモする", (body, close) => {
    const q = document.createElement("div");
    q.className = "mutedText";
    q.textContent = "疑問：" + n0.text;
    const ora = (n0.replies || []).filter((r) => r.oral && !r.mine).slice(-1)[0];
    const a = document.createElement("div");
    a.className = "mutedText";
    a.textContent = ora ? `${ora.from || "上司"}さんが口頭で回答済み${ora.oralNote ? "：" + ora.oralNote : ""}` : "";
    const ta = document.createElement("textarea");
    ta.className = "sheetTextarea";
    ta.id = "ansMemoInput";
    ta.placeholder = "聞いた答えを、自分の言葉で（例：2階トイレの排水は梁の下を通す。勾配は…）";
    ta.value = last0 ? last0.text : "";
    const w = document.createElement("div");
    w.className = "mutedText";
    w.textContent = "自分だけに見えます。上司の見守りには出ません。直した時は新しい版として残り、前の版も消えません。";
    body.append(q, a, ta, w);
    body.appendChild(
      sheetButton("保存する", "btnPrimary btnLarge", async () => {
        const text = ta.value.trim();
        if (!text) return ta.focus();
        const rec = checkRecOf(it.id); // 開いている間に返信が届いていても消さないよう、今のメモを取り直す
        const n = (rec.notes || []).find((x) => x.id === id);
        if (!n) return close();
        const memos = (n.answerMemos = n.answerMemos || []);
        if (memos.length && memos[memos.length - 1].text === text) return close(); // 変わっていなければ版を増やさない
        const memo = { ver: memos.length + 1, text, at: new Date().toISOString() };
        memos.push(memo);
        n.updatedAt = memo.at;
        await saveCheckRec(rec);
        enqueueGas({ kind: "memo", id: `${n.id}.m${memo.ver}`, thread: n.id, ver: memo.at, payload: answerMemoPayload(it, n, "memo", memo) });
        close();
        renderMemoSection(it);
        toast(memo.ver > 1 ? "答えのメモを直しました（新しい版として残しました）" : "答えをメモしました");
      })
    );
    body.appendChild(sheetButton("やめる", "btnGhost", close));
    setTimeout(() => ta.focus(), 300);
  });
}
async function skipAnswerMemo(it, id) {
  const rec = checkRecOf(it.id);
  const n = (rec.notes || []).find((x) => x.id === id);
  if (!n || (n.answerMemos || []).length) return;
  n.answerMemoSkip = { at: new Date().toISOString() };
  n.updatedAt = n.answerMemoSkip.at;
  await saveCheckRec(rec);
  enqueueGas({ kind: "memo", id: `${n.id}.skip`, thread: n.id, ver: n.answerMemoSkip.at, payload: answerMemoPayload(it, n, "skip", null) });
  renderMemoSection(it);
  toast("今回はメモしないことにしました");
}
// ホームの「やること」に出す：答えのメモ待ちの疑問（全現場。古い口頭の返信から順）
function pendingOralMemos(sums) {
  const oralAt = (n) => (n.replies || []).filter((r) => r.oral && !r.mine).reduce((m, r) => (r.at > m ? r.at : m), "");
  return sums
    .flatMap((x) => Object.values(x.recs || {}).flatMap((r) => (r.notes || []).filter(isOralMemoPending).map((n) => ({ site: x.site, rec: r, n }))))
    .sort((a, b) => (oralAt(a.n) < oralAt(b.n) ? -1 : 1));
}

// 疑問への書き足し（上司とのやりとりを続ける）
function addNoteFollowup(it, id) {
  const rec = checkRecOf(it.id);
  const n = (rec.notes || []).find((x) => x.id === id);
  if (!n) return;
  openSheet("書き足す", (body, close) => {
    const ta = document.createElement("textarea");
    ta.className = "sheetTextarea";
    ta.placeholder = "上司への返事・追加で聞きたいこと";
    body.appendChild(ta);
    if (!gasOn()) {
      const w = document.createElement("div");
      w.className = "mutedText";
      w.textContent = "設定の「上司とのやりとり」で合言葉を入れると、すぐ上司に届きます。入れていない時は、次の週の報告と一緒に届きます。";
      body.appendChild(w);
    }
    body.appendChild(
      sheetButton("書き足す", "btnPrimary btnLarge", async () => {
        const text = ta.value.trim();
        if (!text) return ta.focus();
        const rec = checkRecOf(it.id); // 開いている間に返信が届いていても消さないよう、今のメモを取り直す
        const n = (rec.notes || []).find((x) => x.id === id);
        if (!n) return close();
        const me = getSetting(USER_NAME_KEY);
        const r = { id: newId(), from: me, text, at: new Date().toISOString(), readAt: new Date().toISOString(), mine: true };
        n.replies = n.replies || [];
        n.replies.push(r);
        n.updatedAt = r.at;
        await saveCheckRec(rec);
        enqueueGas({ kind: "reply", id: r.id, thread: n.id, to: "上司", ver: r.at, payload: { note_id: n.id, text, from: me, from_role: "監督", at: r.at, site: (currentSite() || {}).name || "", item: it.name } });
        close();
        renderMemoSection(it);
        toast(gasOn() ? "書き足しました（上司に届きます）" : "書き足しました");
      })
    );
    body.appendChild(sheetButton("やめる", "btnGhost", close));
    setTimeout(() => ta.focus(), 300);
  });
}
function initGas() {
  const input = $("gasTokenInput");
  if (!input) return;
  input.value = getSetting(GAS_TOKEN_KEY);
  input.addEventListener("change", () => {
    setSetting(GAS_TOKEN_KEY, input.value.trim());
    setSetting(GAS_CURSOR_KEY, "0");
    toast(input.value.trim() ? "合言葉を保存しました" : "合言葉を消しました");
  });
  $("gasCheckBtn").addEventListener("click", async () => {
    setSetting(GAS_TOKEN_KEY, input.value.trim());
    if (!gasOn()) return toast("合言葉を入れてください");
    try {
      const j = await gasCall({ action: "whoami" });
      const app = getSetting(USER_NAME_KEY);
      $("gasStatus").textContent = `つながりました：${j.me.name}（${j.me.role}${j.me.team ? "・" + j.me.team : ""}）`;
      if (!samePerson(j.me.name, app)) alert(`合言葉の名前（${j.me.name}）と、このアプリの苗字（${app || "未登録"}）が違います。返信が届かなくなるので、設定の苗字を合わせてください。`);
      syncGas();
    } catch (e) {
      $("gasStatus").textContent = e.message === "unauthorized" ? "合言葉が違うか、止められています" : "つながりませんでした";
    }
  });
  $("gasSyncBtn").addEventListener("click", () => syncGas(true));
  if ($("stateSyncBtn")) $("stateSyncBtn").addEventListener("click", () => syncStates(true));
  if ($("stateStatus") && getSetting("stateSyncAt")) $("stateStatus").textContent = `最後に同期：${fmtDateTime(getSetting("stateSyncAt"))}`;
  // 開いた時・画面に戻った時・3分ごと（開いている間）に受け取る。電波が戻ったら送り直す
  setTimeout(() => syncGas(), 2500);
  setTimeout(() => syncStates(), 4000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      syncGas();
      syncStates();
    } else if (statePushTimer) {
      // 画面から離れる時は、待っている分をすぐ送る
      clearTimeout(statePushTimer);
      statePushTimer = null;
      syncStates();
    }
  });
  setInterval(() => {
    if (document.visibilityState === "visible") {
      syncGas();
      syncStates();
    }
  }, 3 * 60 * 1000);
  window.addEventListener("online", () => flushGas());
}


/* ---------- チェック記録の同期（GAS の states。写真は送らない） ----------
   ・同じ人の別の端末（PC とスマホなど）：現場ごとのチェック記録を置き、項目ごとに新しい方を取り込む（外したチェックも、項目ごと新しい方になる）
   ・同じ工事番号の他の人：チェックを付けた印だけを読み、「○○さんが確認済み」と表示する（自分のチェックにはしない＝育成の記録は人ごとのまま）
   開いた時・画面に戻った時・3分ごと・チェックを付けて少し後・「今すぐ同期」で動く。合言葉を入れた人だけ */
const STATE_SENT_KEY = "genba-photo-state-sent"; // key → 最後に送った中身の印（同じなら送らない）
const OTHERS_KEY = "genba-photo-others"; // key → [{ person, at: {itemId: {checkKey: 日時}} }]
let othersByKey = {};
try {
  othersByKey = JSON.parse(localStorage.getItem(OTHERS_KEY) || "{}");
} catch (e) {}
let stateSyncing = false;
let statePushTimer = null;
const DELETED_SITES_KEY = "genba-photo-deleted-sites"; // この端末で消した現場の id（同期で作り直さないように）
function deletedSiteIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(DELETED_SITES_KEY) || "[]"));
  } catch (e) {
    return new Set();
  }
}
function rememberDeletedSite(id) {
  const ids = deletedSiteIds();
  ids.add(id);
  try {
    localStorage.setItem(DELETED_SITES_KEY, JSON.stringify([...ids].slice(-200)));
  } catch (e) {}
}

function stateKeyOf(site) {
  const k = normKoujiNo(site && site.koujiNo);
  return k ? `k:${k}` : `s:${site.id}`;
}
function textSig(t) {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return `${t.length}:${h}`;
}
async function buildSiteState(site) {
  const recs = await dbGetAll("checks", "siteId", site.id);
  const photoKeys = {};
  const sitePhotos = await getSitePhotos(site.id);
  sitePhotos.filter(isRecordPhoto).forEach((p) => {
    if (p.itemId && p.checkKey) (photoKeys[p.itemId] = photoKeys[p.itemId] || {})[p.checkKey] = 1;
  });
  recs.forEach((r) => (r.remotePhotos || []).forEach((k) => ((photoKeys[r.itemId] = photoKeys[r.itemId] || {})[k] = 1)));
  const items = {};
  let updated = "";
  const itemById = manualMeta ? Object.fromEntries(manualMeta.items.map((x) => [x.id, x])) : {};
  recs.forEach((r) => {
    const m = {};
    Object.entries(r.marks || {}).forEach(([k, v]) => (m[k] = (v && v.at) || ""));
    const it = { u: r.updatedAt || "", m };
    if (r.na) it.na = true;
    if (r.naAt) it.naAt = r.naAt;
    if (r.naChecks && Object.keys(r.naChecks).length) it.nc = r.naChecks;
    if (r.noPhoto && Object.keys(r.noPhoto).length) it.np = r.noPhoto;
    if (r.notes && r.notes.length) it.notes = r.notes;
    if (r.deletedNotes && r.deletedNotes.length) it.dn = r.deletedNotes;
    if (photoKeys[r.itemId]) it.ph = Object.keys(photoKeys[r.itemId]);
    if (itemById[r.itemId]) it.g = groupOfProcess(itemById[r.itemId].cat).name; // 見守りで段階ごとに数えるため
    items[r.itemId] = it;
    if ((r.updatedAt || "") > updated) updated = r.updatedAt || "";
  });
  const info = { id: site.id, name: site.name, koujiNo: site.koujiNo || "", members: site.members || [], kind: site.kind || "", startGroup: site.startGroup || 0, createdAt: site.createdAt || "", completedAt: site.completedAt || "", pauses: site.pauses || [], keyAt: site.keyAt || "", customerName: site.customerName || "" };
  // 段階ごとの進み具合（週の報告の progress と同じ形）
  let progress = null;
  if (manualMeta) {
    const recMap = Object.fromEntries(recs.map((r) => [r.itemId, r]));
    const phMap = {};
    Object.entries(photoKeys).forEach(([itemId, ks]) => Object.keys(ks).forEach((k) => (phMap[`${itemId}|${k}`] = true)));
    progress = GROUPS.map((g, i) => {
      const pr = groupProgress(g, recMap, phMap, { ownOnly: true });
      return { group: g.name, checks_done: pr.checksDone, checks_total: pr.checks, checks_na: pr.checksNa, photos_done: pr.photosDone, photos_total: pr.photos, before_start: i < (site.startGroup || 0) };
    });
  }
  // 最近の報告の要約（写真なし。スマホの見守りで「いつ・どの工程・どんな様子」を見るため）
  const allReps = await dbGetAll("reports", "siteId", site.id);
  const weeks = [...new Set(allReps.map((r) => r.week).filter(Boolean))].sort(); // 報告した週の一覧（別の端末で「報告済み」に数えるため）
  const reps = allReps.sort((a, b) => ((a.createdAt || "") < (b.createdAt || "") ? 1 : -1)).slice(0, 3);
  const reports = reps.map((r) => {
    const counts = {};
    sitePhotos.filter((ph) => ph.reportId === r.id).forEach((ph) => {
      const n = processOf(ph.processId).name;
      counts[n] = (counts[n] || 0) + 1;
    });
    const procs = Object.entries(r.procNotes || {})
      .map(([pid, v]) => ({ no: processOf(pid).no, name: processOf(pid).name, status: procStatusLabel(v.status), note: (v.text || "").trim() }))
      .filter((x) => x.status || x.note)
      .sort((a, b) => a.no - b.no);
    const d = r.reportDraft || {};
    return { start: r.start, end: r.end, week: r.week || "", at: r.createdAt || "", kind: r.kind || "sent", memo: r.memo || "", processes: procs, customer: { done_other: (d.doneOther || "").trim(), next: (d.next || "").trim() }, photos: counts };
  });
  if (reports.length && reports[0].at > updated) updated = reports[0].at; // 報告したら送り直す
  return { key: stateKeyOf(site), kouji_no: normKoujiNo(site.koujiNo), site_id: site.id, site: site.name, updated_at: updated, state: JSON.stringify({ v: 1, site: info, items, progress, reports, weeks }) };
}
// 自分の記録を送る（中身が前回と同じ現場は送らない）
async function pushStates(force = false) {
  const sites = (await getSites()).filter((s) => !s.archived);
  let sent = {};
  try {
    sent = JSON.parse(localStorage.getItem(STATE_SENT_KEY) || "{}");
  } catch (e) {}
  const list = [];
  for (const site of sites) {
    const st = await buildSiteState(site);
    if (!st.updated_at) st.updated_at = site.createdAt || new Date().toISOString(); // まだ何も付けていない現場も、登録したことを送る（共有の候補に出るように）
    const sig = textSig(st.state);
    if (!force && sent[st.key] === sig) continue;
    list.push({ st, sig });
  }
  if (!list.length) return 0;
  for (let i = 0; i < list.length; i += 30) await gasCall({ action: "putStates", states: list.slice(i, i + 30).map((x) => x.st) });
  list.forEach((x) => (sent[x.st.key] = x.sig));
  try {
    localStorage.setItem(STATE_SENT_KEY, JSON.stringify(sent));
  } catch (e) {}
  return list.length;
}
// 別の端末の自分の記録を、項目ごとに新しい方で取り込む
async function mergeMine(site, state) {
  const me = getSetting(USER_NAME_KEY);
  const local = Object.fromEntries((await dbGetAll("checks", "siteId", site.id)).map((r) => [r.itemId, r]));
  const readAt = Object.fromEntries(Object.values(local).map((r) => [r.itemId, r.updatedAt || ""])); // 読んだ時点の更新日時（下で書き換える前に控える）
  const changed = [];
  Object.entries(state.items || {}).forEach(([itemId, it]) => {
    const r = local[itemId];
    const remoteU = it.u || "";
    if (r && (r.updatedAt || "") >= remoteU) {
      // 写真の有無だけは別の端末の分を覚えておく（表示用）
      const phs = [...new Set((it.ph || []).map((k) => upgradeKey(itemId, k)))];
      const ph = phs.join("|");
      if ((r.remotePhotos || []).join("|") !== ph) {
        r.remotePhotos = phs;
        changed.push(r);
      }
      return;
    }
    const rec = r || { key: `${site.id}|${itemId}`, siteId: site.id, itemId, na: false, marks: {} };
    rec.marks = Object.fromEntries(Object.entries(it.m || {}).map(([k, at]) => [k, { at, by: me }]));
    rec.na = !!it.na;
    if (it.naAt) rec.naAt = it.naAt;
    rec.naChecks = it.nc || {};
    rec.noPhoto = it.np || {};
    // メモは id でまとめる（どちらかにしか無いものは足す）。どちらかで消したメモは外す
    const gone = new Set([...(rec.deletedNotes || []), ...(it.dn || [])]);
    const notes = (rec.notes || []).filter((n) => !gone.has(n.id));
    (it.notes || []).forEach((n) => {
      if (n && n.id && !gone.has(n.id) && !notes.some((x) => x.id === n.id)) notes.push(n);
    });
    rec.notes = notes.sort((a, b) => (a.at < b.at ? -1 : 1));
    if (gone.size) rec.deletedNotes = [...gone];
    rec.remotePhotos = it.ph || [];
    rec.updatedAt = remoteU; // 取り込んだ時刻にしない（送り返しの行ったり来たりを防ぐ）
    upgradeRecKeys(rec);
    changed.push(rec);
  });
  if (changed.length) {
    // 読んだ後にこの端末でチェックを付けた項目は、取り込みで上書きしない
    const now = Object.fromEntries((await dbGetAll("checks", "siteId", site.id)).map((r) => [r.itemId, r.updatedAt || ""]));
    const safe = changed.filter((r) => (now[r.itemId] || "") === (readAt[r.itemId] || ""));
    if (safe.length) await dbPutMany("checks", safe);
    return safe.length;
  }
  return changed.length;
}
async function syncStates(manual = false) {
  if (!gasOn() || stateSyncing) return;
  stateSyncing = true;
  try {
    const sites = (await getSites()).filter((s) => !s.archived);
    const keyToSite = {};
    sites.forEach((s) => (keyToSite[stateKeyOf(s)] = s));
    const j = await gasCall({ action: "getStates", keys: Object.keys(keyToSite), mine: true });
    let merged = 0;
    let added = 0;
    const others = {};
    for (const x of j.states || []) {
      let st = {};
      try {
        st = JSON.parse(x.state || "{}");
      } catch (e) {
        continue;
      }
      if (x.mine) {
        if (st.deleted) continue; // 消した現場の記録は取り込まない
        let site = keyToSite[x.key];
        // 別の端末にしか無い現場は、この端末にも作る（同じ現場の id のまま）
        if (!site && st.site && st.site.id && !st.deleted && !deletedSiteIds().has(st.site.id) && !sites.some((s) => s.id === st.site.id)) {
          const all = await getSites();
          if (all.some((s) => s.id === st.site.id)) continue; // 完工などで外した現場は戻さない
          site = { id: st.site.id, name: st.site.name, koujiNo: st.site.koujiNo, customerName: st.site.customerName || "", members: st.site.members || [], kind: st.site.kind || "", startGroup: st.site.startGroup || 0, createdAt: st.site.createdAt || new Date().toISOString(), archived: false, processes: [], lastReportEnd: null, pauses: st.site.pauses || [] };
          await dbPut("sites", site);
          keyToSite[x.key] = site;
          added++;
        }
        if (site) {
          // 別の端末で報告した週（報告の記録は送った端末にしか無いので、週だけ受け取って「報告済み」に数える）。
          // この端末で取り消した週（forgotWeeks）は、置き場所が新しくなるまで受け取らない
          const fresh = (await dbGet("sites", site.id)) || site; // 通信の間に書いた書きかけなどを、古い site で上書きしない
          const forgot = fresh.forgotWeeks || [];
          const weeks = [...new Set([...(st.weeks || []), ...(st.reports || []).map((r) => r.week)].filter((w) => w && !forgot.includes(w)))].sort();
          // お客様名は、この端末で空の時だけ別の端末の値を入れる（この端末で入れた名前は上書きしない）
          const cn = (st.site && st.site.customerName) || "";
          if (cn && !fresh.customerName) {
            fresh.customerName = cn;
            await dbPut("sites", fresh);
            merged++;
          }
          if (weeks.join() !== (fresh.remoteWeeks || []).join()) {
            fresh.remoteWeeks = weeks;
            await dbPut("sites", fresh);
            merged++;
          }
          merged += await mergeMine(fresh, st);
        }
      } else {
        const at = {};
        const ph = {};
        Object.entries(st.items || {}).forEach(([itemId, it]) => {
          at[itemId] = it.m || {};
          if (Array.isArray(it.ph) && it.ph.length) ph[itemId] = it.ph;
        });
        (others[x.key] = others[x.key] || []).push({ person: x.person, at, ph });
      }
    }
    const othersChanged = JSON.stringify(others) !== JSON.stringify(othersByKey);
    othersByKey = others;
    try {
      localStorage.setItem(OTHERS_KEY, JSON.stringify(others));
    } catch (e) {}
    const sent = await pushStates(manual);
    // 取り消した週は置き場所からも消えたので、次からは普通に受け取る
    for (const s of (await getSites()).filter((x) => (x.forgotWeeks || []).length)) {
      delete s.forgotWeeks;
      await dbPut("sites", s);
    }
    setSetting("stateSyncAt", new Date().toISOString());
    if ($("stateStatus")) $("stateStatus").textContent = `最後に同期：${fmtDateTime(new Date().toISOString())}`;
    if (merged || added) {
      await refreshSites();
      await loadSiteChecks();
      // 報告タブで書いている途中は作り直さない（入力欄が作り直されてキーボードが閉じ、書きかけが古く見えるため）
      const typing = document.activeElement && /^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName) && document.activeElement.closest("#reportView");
      if (!typing) rerenderCurrentView();
    } else if (othersChanged && ["groupView", "dashView", "requiredView"].includes(currentView)) {
      rerenderCurrentView(); // 同じ現場の人のチェック・写真で、済み・次の項目・撮り忘れが変わる
    }
    try {
      const mv = await checkManualVersion();
      const tv = await checkTebikiVersion();
      if ((mv || tv) && (manualUpdateAvailable() || tebikiUpdateAvailable()) && currentView === "dashView") renderDash();
    } catch (e) {
      /* ignore */
    }
    try {
      if ((await fetchSharedOffers()) && currentView === "dashView") renderDash();
    } catch (e) {
      /* 共有の確認だけ失敗しても、同期は済んでいる */
    }
    if (manual) toast(added ? `同期しました（別の端末の現場 ${added}件を追加）` : merged ? `同期しました（別の端末の記録を ${merged}項目 取り込み）` : sent ? "同期しました（この端末の記録を送りました）" : "同期しました（変わったところはありません）");
  } catch (e) {
    console.error(e);
    if (manual) toast(e.message === "unauthorized" ? "合言葉が違うか、止められています" : "同期できませんでした（電波の良い所でもう一度）");
  } finally {
    stateSyncing = false;
  }
}
// チェックを付けたら少し待ってから送る（続けて付ける間はまとめる）
function scheduleStatePush() {
  if (!gasOn()) return;
  clearTimeout(statePushTimer);
  statePushTimer = setTimeout(() => {
    statePushTimer = null;
    syncStates(); // 受け取ってから送る（別の端末の新しい分を先に取り込む）
  }, 6000);
}
// 同じ現場（同じ工事番号）の他の人の記録。工程の進み具合・完了・次の項目・撮り忘れは「誰かが確認・撮影すれば済み」で数える（現場単位）。
// 記録（marks）は付けた本人のものだけで、相手のチェックを自分の記録にはしない。上司に送る進み具合（同期の progress・週の報告の progress）は本人の分だけで数える（ownOnly）
function othersOf(site) {
  return (site && othersByKey[stateKeyOf(site)]) || [];
}
function otherHasMark(site, itemId, key) {
  return othersOf(site).some((o) => Object.keys(o.at[itemId] || {}).some((k) => upgradeKey(itemId, k) === key));
}
function othersWithPhoto(site, itemId, key) {
  return othersOf(site).filter((o) => ((o.ph && o.ph[itemId]) || []).some((k) => upgradeKey(itemId, k) === key)).map((o) => o.person);
}
// 自分か、同じ現場の誰かが付けたか
function isMarkedHere(rec, itemId, key, site = currentSite()) {
  return !!(rec && rec.marks && rec.marks[key]) || otherHasMark(site, itemId, key);
}
// 同じ現場の他の人が付けたチェック（新しい順）
function othersMarked(itemId, key) {
  const site = currentSite();
  if (!site) return [];
  return (othersByKey[stateKeyOf(site)] || [])
    .map((o) => ({ person: o.person, at: Object.entries(o.at[itemId] || {}).filter(([k]) => upgradeKey(itemId, k) === key).map(([, at]) => at).sort().pop() }))
    .filter((x) => x.at)
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}

/* ---------- 上司からの返信（現場ナビ 見守りが Box の「返信」フォルダに書き出す genba-reply JSON） ---------- */
// どのメモへの返信かは note_id で探す。ほかの監督あての返信も同じフォルダに入るので、この端末に無いメモへの返信は黙って飛ばす
async function onRepliesPicked() {
  const input = $("replyInput");
  const files = [...input.files];
  input.value = "";
  if (!files.length) return;
  const replies = [];
  const tasks = [];
  for (const f of files) {
    try {
      const j = JSON.parse(await f.text());
      (Array.isArray(j) ? j : [j]).forEach((x) => {
        if (x && x.kind === "genba-reply" && x.note_id) replies.push(x);
        else if (x && x.kind === "genba-task" && x.id) tasks.push(x);
      });
    } catch (e) {}
  }
  if (!replies.length && !tasks.length) {
    alert("返信・宿題のファイルが見つかりませんでした。Box の「返信」フォルダにある「返信_〜.json」「宿題_〜.json」を選んでください。");
    return;
  }
  const tasksAdded = tasks.length ? await importTasks(tasks) : 0;
  const recs = await dbGetAll("checks");
  const byNote = new Map();
  recs.forEach((r) => (r.notes || []).forEach((n) => byNote.set(n.id, { r, n })));
  const changed = new Set();
  let added = 0;
  let already = 0;
  replies.forEach((x) => {
    const hit = byNote.get(x.note_id);
    if (!hit) return;
    hit.n.replies = hit.n.replies || [];
    if (hit.n.replies.some((y) => y.id === x.id)) {
      already++;
      return;
    }
    hit.n.replies.push({ id: x.id, from: x.from || "", text: x.text || "", at: x.at || new Date().toISOString(), readAt: null, ...(x.oral ? { oral: true, oralNote: String(x.oral_note || "") } : {}) });
    hit.n.replies.sort((p, q) => (p.at < q.at ? -1 : 1));
    changed.add(hit.r);
    added++;
  });
  if (changed.size) await dbPutMany("checks", [...changed]);
  await loadSiteChecks();
  const got = [added ? `返信 ${added}件` : "", tasksAdded ? `宿題 ${tasksAdded}件` : ""].filter(Boolean).join("・");
  if (got) toast(`上司からの${got}を取り込みました`);
  else if (already || tasks.length) toast("新しい返信・宿題はありませんでした（取り込み済みです）");
  else toast("この端末のメモへの返信はありませんでした");
  rerenderCurrentView();
}

// まだ読んでいない返信（全現場）。ホームに出す
async function unreadReplies() {
  const out = [];
  const active = new Set((await getSites()).filter((x) => !x.archived).map((x) => x.id));
  (await dbGetAll("checks")).filter((r) => active.has(r.siteId)).forEach((r) =>
    (r.notes || []).forEach((n) => (n.replies || []).forEach((x) => !x.readAt && out.push({ rec: r, note: n, reply: x })))
  );
  return out.sort((p, q) => (p.reply.at < q.reply.at ? 1 : -1));
}

// 返信の付いたメモの項目を開く（別の現場のメモなら、その現場に切り替える）
async function openReplyItem(rec) {
  if (rec.siteId !== currentSiteId) await setCurrentSite(rec.siteId);
  const it = manualMeta && manualMeta.items.find((x) => x.id === rec.itemId);
  if (!it) {
    toast("この項目はマニュアルに見つかりませんでした");
    return;
  }
  currentMTab = "check";
  await openGroup(groupOfProcess(it.cat).id, it.id);
  const sec = $("memoSection");
  if (sec) sec.scrollIntoView({ block: "start" });
}

// 疑問の状態（回答待ち ⇔ 解決済み）。いつ・誰が解決にしたかも残す
async function toggleNoteStatus(it, id) {
  const rec = checkRecOf(it.id);
  const n = (rec.notes || []).find((x) => x.id === id);
  if (!n) return;
  if (n.status === "resolved") {
    n.status = "open";
    delete n.resolvedAt;
    delete n.resolvedBy;
  } else {
    if (!confirm("この疑問を「解決済み」にしますか？")) return;
    n.status = "resolved";
    n.resolvedAt = new Date().toISOString();
    n.resolvedBy = getSetting(USER_NAME_KEY);
  }
  n.updatedAt = new Date().toISOString();
  await saveCheckRec(rec);
  sendNoteToGas(it, n);
  renderMemoSection(it);
}

async function deleteMemo(it, id) {
  if (!confirm("このメモを削除しますか？")) return;
  const rec = checkRecOf(it.id);
  const gone = (rec.notes || []).find((n) => n.id === id);
  if (gone) sendNoteToGas(it, gone, { deleted: true });
  rec.notes = (rec.notes || []).filter((n) => n.id !== id);
  rec.deletedNotes = [...new Set([...(rec.deletedNotes || []), id])]; // 別の端末から同期で戻ってこないように
  await saveCheckRec(rec);
  renderMemoSection(it);
}

// 右上のカメラ：今開いている項目の工程（17分類）の報告写真のページへ
function shootFromGroup() {
  const it = groupItems[currentItemIdx];
  openIntake({ pid: it ? it.cat : groupOf(currentGroupId).cats[0], itemId: it ? it.id : null });
}

/* ---------- 工程の検索 ---------- */
// 初心者が現場で聞いた工程名からでもマニュアルに辿り着けるよう、項目名だけでなく
// 概要・ポイント・チェック項目の文章からも探す。ひらがな/カタカナ・全角/半角は区別しない。
// 言い換え（建て方＝上棟 など）はマニュアルパックの synonyms で足していく

let searchIndex = null;

function normText(s) {
  return String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
    .replace(/[\s・、。,.（）()「」『』【】\-－ー〜~]/g, "");
}

function buildSearchIndex() {
  if (!manualMeta) return [];
  return allManualItems().map((it) => {
    const tx = it.text || {};
    const p = processOf(it.cat);
    const g = groupOfProcess(it.cat);
    const fields = [
      { label: "", raw: it.name, w: 10 },
      { label: "", raw: `${p.name} ${g.name}`, w: 3 },
      { label: "概要", raw: tx.summary || "", w: 3 },
      ...(tx.purpose || []).concat(tx.goal || []).map((x) => ({ label: "ポイント", raw: x.text, w: 2 })),
      ...(tx.checks || []).map((x) => ({ label: "チェック", raw: x.text, w: 2 })),
      ...(tx.prep || []).map((x) => ({ label: "事前準備", raw: x.text, w: 1 })),
    ].filter((f) => f.raw);
    fields.forEach((f) => (f.n = normText(f.raw)));
    return { it, g, fields, no: normText(it.no) };
  });
}

// 入力語＋言い換え辞書で同じ組にある語（部分一致で置き換えたものも含む）
function expandTerm(term) {
  const n = normText(term);
  const out = new Set([n]);
  ((manualMeta && manualMeta.synonyms) || []).forEach((group) => {
    const words = group.map(normText).filter(Boolean);
    words.forEach((w) => {
      if (n.includes(w)) words.forEach((other) => out.add(n.replace(w, other)));
    });
  });
  return [...out].filter(Boolean);
}

function searchManual(query) {
  if (!searchIndex) searchIndex = buildSearchIndex();
  const terms = query.split(/[\s　]+/).filter(Boolean).map(expandTerm).filter((v) => v.length);
  if (!terms.length) return [];
  const results = [];
  searchIndex.forEach((entry, order) => {
    let score = 0;
    let hit = null;
    for (const variants of terms) {
      let best = 0;
      if (variants.some((v) => entry.no && entry.no === v)) best = 12;
      for (const f of entry.fields) {
        const v = variants.find((x) => f.n.includes(x));
        if (!v) continue;
        let w = f.w;
        if (v !== variants[0]) w *= 0.7; // 言い換えで当たったものは、入力した言葉そのままより下に出す
        else if (f.w === 10 && f.n.startsWith(v)) w += 4;
        if (w > best) best = w;
        if (!hit && f.label) hit = { f, v };
      }
      if (!best) return; // すべての語に当てはまる項目だけ出す
      score += best;
    }
    results.push({ entry, score, hit, order });
  });
  return results.sort((a, b) => b.score - a.score || a.order - b.order).slice(0, 50);
}

// 正規化した文字で当たった箇所を、元の文字列の上で強調する
function highlight(raw, v) {
  const chars = [...raw];
  const map = [];
  let norm = "";
  chars.forEach((c, i) => {
    const n = normText(c);
    for (const x of n) {
      norm += x;
      map.push(i);
    }
  });
  const pos = norm.indexOf(v);
  if (pos < 0) return esc(raw);
  const start = map[pos];
  const end = map[pos + v.length - 1] + 1;
  return esc(chars.slice(0, start).join("")) + "<mark>" + esc(chars.slice(start, end).join("")) + "</mark>" + esc(chars.slice(end).join(""));
}

function renderSearch() {
  const q = $("searchInput").value.trim();
  const box = $("searchResults");
  box.innerHTML = "";
  $("searchHint").hidden = !!q;
  if (!manualMeta) {
    box.appendChild(manualEmptyCard());
    return;
  }
  if (!q) return;
  const results = searchManual(q);
  const tebikiFound = searchTebiki(q); // 手引書の当たりは、マニュアルの当たりの下にまとめて出す
  const count = document.createElement("div");
  count.className = "searchCount";
  count.textContent = results.length ? `${results.length}件見つかりました` : tebikiFound.length ? "マニュアルの項目には見つかりませんでした。" : "見つかりませんでした。別の言葉や、短い言葉で試してください。";
  box.appendChild(count);
  results.forEach(({ entry, hit }) => {
    const { it, g } = entry;
    const b = document.createElement("button");
    b.className = "searchItem";
    b.innerHTML =
      `<span class="itemChipNo">${esc(it.no || "・")}</span>` +
      `<span class="searchText"><span class="searchName">${esc(it.name)}</span>` +
      `<span class="searchMeta"><span class="pill pillWood">${esc(g.name)}</span>${esc(processOf(it.cat).name)}</span>` +
      (hit ? `<span class="searchSnippet">${esc(hit.f.label)}：${highlight(hit.f.raw, hit.v)}</span>` : "") +
      `</span><span class="chev">${icon(ICONS.chevron, 18)}</span>`;
    b.addEventListener("click", () => {
      $("searchInput").blur();
      openGroup(g.id, it.id);
    });
    box.appendChild(b);
  });
  renderTebikiSearch(box, q, tebikiFound);
}

// iPhoneでキーボードを出すため、タップの処理の中で同期的にフォーカスする
function openSearch() {
  openSubView("searchView");
  const input = $("searchInput");
  input.focus();
  renderSearch();
}

function fmtDateTime(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

async function onManualPicked() {
  const input = $("manualInput");
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  await importManualPack(() => file.text(), "Boxの「マニュアル_○○.json」を選んでいるか確認してください。");
}

// マニュアルの新しい版：配っている版の日時（GAS）と、この端末で受け取った版の日時を比べる
const MANUAL_LATEST_KEY = "genba-photo-manual-latest";
const MANUAL_GOT_KEY = "genba-photo-manual-got";
async function checkManualVersion() {
  if (!gasOn() || !manualMeta) return false;
  const last = Number(localStorage.getItem(MANUAL_LATEST_KEY + ":at") || 0);
  if (Date.now() - last < 12 * 3600 * 1000) return false; // 半日に1回
  try {
    const info = await gasCall({ action: "manualInfo" }, 60000);
    localStorage.setItem(MANUAL_LATEST_KEY, info.updated || "");
    localStorage.setItem(MANUAL_LATEST_KEY + ":at", String(Date.now()));
    return true;
  } catch (e) {
    return false;
  }
}
function manualUpdateAvailable() {
  try {
    const latest = localStorage.getItem(MANUAL_LATEST_KEY) || "";
    if (!latest || !manualMeta) return false;
    const got = localStorage.getItem(MANUAL_GOT_KEY) || manualMeta.importedAt || "";
    return latest > got;
  } catch (e) {
    return false;
  }
}
// 合言葉でマニュアルを受け取る（GAS が会社の Google ドライブから分けて渡す。約30MB なので Wi-Fi で）
async function receiveManualViaGas() {
  if (!gasOn()) return toast("先に「上司とのやりとり」に合言葉を入れてください");
  if (!confirm("マニュアル（約30MB）を受け取ります。Wi-Fi のある所で行ってください。1〜2分かかります。続けて標準施工手引書（約26MB）も受け取ります（まだ配られていない時は飛ばします）。")) return;
  const ok = await importManualPack(async () => {
    setProcessing(true, "マニュアルを受け取っています...");
    const info = await gasCall({ action: "manualInfo" }, 60000);
    receivedManualUpdated = info.updated || "";
    const parts = [];
    for (let i = 0; i < info.chunks; i++) {
      setProcessing(true, `マニュアルを受け取っています... ${i + 1} / ${info.chunks}`);
      for (let t = 0; ; t++) {
        try {
          parts.push((await gasCall({ action: "manualChunk", i, updated: info.updated }, 90000)).data);
          break;
        } catch (e) {
          const network = e.name === "AbortError" || e instanceof TypeError; // 返事が来なかった・つながらなかった
          if (t >= 2 || !network) throw e;
        }
      }
    }
    return parts.join("");
  }, "電波の良い所（Wi-Fi）で、もう一度押してください。続く時は、iPhone の空き容量も確かめてください。");
  if (ok) await receiveTebikiViaGas(true); // マニュアルのあと、続けて手引書（無ければ静かに飛ばす）
}

let receivedManualUpdated = "";
async function importManualPack(getText, failHint) {
  const tourShown = !$("tour").hidden;
  $("tour").hidden = true;
  setProcessing(true, "マニュアルを読み込み中...");
  try {
    const pack = JSON.parse(await getText());
    if (!pack || pack.kind !== "genba-manual-pack" || !Array.isArray(pack.items) || !pack.pages) {
      throw new Error("not a manual pack");
    }
    const pageNos = Object.keys(pack.pages);
    const records = [];
    for (let i = 0; i < pageNos.length; i++) {
      if (i % 10 === 0) setProcessing(true, `マニュアルを取り込み中... ${i} / ${pageNos.length}ページ`);
      const blob = await (await fetch(pack.pages[pageNos[i]])).blob();
      records.push({ page: Number(pageNos[i]), blob });
    }
    await dbClear("manualPages");
    for (let i = 0; i < records.length; i += 20) await dbPutMany("manualPages", records.slice(i, i + 20));
    await dbPut("meta", {
      key: "manual",
      version: pack.version || "",
      title: pack.title || "マニュアル",
      builtAt: pack.built_at || "",
      importedAt: new Date().toISOString(),
      items: pack.items,
      guides: pack.guides || {},
      synonyms: pack.synonyms || [],
      branding: pack.branding || null,
      schema: pack.schema || 1,
    });
    await loadManualMeta();
    try {
      // 合言葉で受け取った時は配っている版の日時、ファイルから取り込んだ時は今の日時を「受け取った版」として覚える
      localStorage.setItem(MANUAL_GOT_KEY, receivedManualUpdated || new Date().toISOString());
    } catch (e) {
      /* ignore */
    }
    receivedManualUpdated = "";
    toast(`マニュアル（${manualMeta.version}版）を取り込みました`);
    if (tourIdx >= 0 && TOUR_STEPS[tourIdx] && TOUR_STEPS[tourIdx].target() === $("manualCard")) {
      tourIdx++;
      setTimeout(renderTourStep, 60);
    }
    if (!$("settingsView").hidden) renderSettings();
    else if (currentView === "groupView") openGroup(currentGroupId);
    else goManual();
    return true;
  } catch (e) {
    console.error(e);
    alert(
      e.message === "unauthorized"
        ? "合言葉が違うか、止められています。木村に確認してください。"
        : e.message === "manual changed"
        ? "受け取っている途中で、マニュアルが新しい版に変わりました。もう一度押してください。"
        : /置き場所|ファイルがありません/.test(e.message)
        ? `マニュアルを受け取れませんでした（${e.message}）。木村に知らせてください。`
        : "マニュアルを取り込めませんでした。" + failHint
    );
    return false;
  } finally {
    setProcessing(false);
    if (tourShown && tourIdx >= 0) renderTourStep();
  }
}

async function deleteManual() {
  if (!confirm("このiPhoneからマニュアルを削除しますか？（写真・報告のデータは消えません）")) return;
  await dbClear("manualPages");
  await dbDeleteMany("meta", ["manual"]);
  await loadManualMeta();
  toast("マニュアルを削除しました");
  renderSettings();
}

/* ---------- 標準施工手引書（2026-11-28 木村さん決定） ----------
   会社の標準施工手引書（A3の図面37枚）を、工程タブの中で見られるようにする。
   手引書は社内資料なのでアプリには入れない。現場訪問マニュアルアプリの tools/build_tebiki.py が作る手引書パック
   （genba-tebiki-pack）を、マニュアルと同じ「合言葉で受け取る」道（GAS の tebikiInfo / tebikiChunk）で受け取り、
   図は Blob で IndexedDB の tebikiPages に、文字（見出し・行・どの項目に関係するか）は meta の "tebiki" に置く */

let tebikiMeta = null; // { key:"tebiki", version, title, source, builtAt, importedAt, pages:[{no, chapter, title, heads, lines, items}] }
const TEBIKI_LATEST_KEY = "genba-photo-tebiki-latest";
const TEBIKI_GOT_KEY = "genba-photo-tebiki-got";

async function loadTebikiMeta() {
  tebikiMeta = await dbGet("meta", "tebiki");
}

// マニュアルの項目と手引書のページを結ぶ鍵：項目の番号（no）。番号が空なら項目名
function tebikiKeyOf(it) {
  return String(it.no == null ? "" : it.no).trim() || String(it.name || "").trim();
}
function tebikiPagesForItem(it) {
  if (!tebikiMeta) return [];
  const k = tebikiKeyOf(it);
  return k ? tebikiMeta.pages.filter((p) => (p.items || []).includes(k)) : [];
}
// 章の絵（1章・3章は工程の絵をそのまま使う）と本のアイコン。手引書の図面は入れない（公開のアプリなので絵だけ）
const TEBIKI_CH_ART = { 基礎工事: "art/g1.webp?v=1", 土台工事: "art/tebiki-ch2.webp?v=1", 軸組工事: "art/g2.webp?v=1", 造作工事: "art/tebiki-ch4.webp?v=1", "防水・通気工事": "art/tebiki-ch5.webp?v=1", 断熱工事: "art/tebiki-ch6.webp?v=1", その他工事: "art/tebiki-ch7.webp?v=1" };
const TEBIKI_BOOK = "art/tebiki-book.webp?v=1";
function tebikiBookIcon(cls = "tbBook") {
  return `<img src="${TEBIKI_BOOK}" class="${cls}" alt="">`;
}
function tebikiPoints(pg) {
  return (pg.heads || [])
    .filter((h) => h.lv === 1)
    .map((h) => h.t.replace(/^[Ａ-Ｚ]：/, ""))
    .slice(0, 5)
    .join("・");
}

/* ----- 受け取り（マニュアルと同じ：GAS からかけらで受け取り、端末に残す） ----- */

let receivedTebikiUpdated = "";

async function checkTebikiVersion() {
  if (!gasOn() || !manualMeta) return false;
  const last = Number(localStorage.getItem(TEBIKI_LATEST_KEY + ":at") || 0);
  if (Date.now() - last < 12 * 3600 * 1000) return false; // 半日に1回
  try {
    const info = await gasCall({ action: "tebikiInfo" }, 60000);
    localStorage.setItem(TEBIKI_LATEST_KEY, info.none ? "" : info.updated || "");
    localStorage.setItem(TEBIKI_LATEST_KEY + ":at", String(Date.now()));
    return true;
  } catch (e) {
    return false;
  }
}
// v142 以前で schema 2（カードつき）を取り込んだ記録：カードの図が入っていないので受け取り直す
function tebikiNeedsReimport() {
  return !!(tebikiMeta && (tebikiMeta.schema || 1) >= 2 && !((tebikiMeta.importedBy || 0) >= 143));
}
function tebikiUpdateAvailable() {
  try {
    if (tebikiNeedsReimport()) return true;
    const latest = localStorage.getItem(TEBIKI_LATEST_KEY) || "";
    if (!latest || !manualMeta) return false;
    const got = localStorage.getItem(TEBIKI_GOT_KEY) || (tebikiMeta && tebikiMeta.importedAt) || "";
    return latest > got;
  } catch (e) {
    return false;
  }
}

// 合言葉で手引書を受け取る。auto：マニュアルを受け取ったあとに続けて呼ぶ時（確認なし。まだ手引書が無い・受け取れない時は静かに飛ばす）
async function receiveTebikiViaGas(auto = false) {
  if (!gasOn()) {
    if (!auto) toast("先に「上司とのやりとり」に合言葉を入れてください");
    return false;
  }
  if (!auto && !confirm("標準施工手引書（約26MB）を受け取ります。Wi-Fi のある所で行ってください。1分ほどかかります。")) return false;
  const tourShown = !$("tour").hidden;
  $("tour").hidden = true;
  setProcessing(true, "標準施工手引書を確かめています...");
  try {
    const info = await gasCall({ action: "tebikiInfo" }, 60000);
    try {
      localStorage.setItem(TEBIKI_LATEST_KEY, info.none ? "" : info.updated || "");
      localStorage.setItem(TEBIKI_LATEST_KEY + ":at", String(Date.now()));
    } catch (e) {
      /* ignore */
    }
    if (info.none) {
      if (!auto) toast("標準施工手引書は、まだ配られていません");
      return false;
    }
    // マニュアルの後に続けて受け取る時、手引書が変わっていなければ受け取り直さない（約26MB を無駄にしない）
    if (auto && tebikiMeta && info.updated && localStorage.getItem(TEBIKI_GOT_KEY) === info.updated && !tebikiNeedsReimport()) return false;
    const parts = [];
    for (let i = 0; i < info.chunks; i++) {
      setProcessing(true, `標準施工手引書を受け取っています... ${i + 1} / ${info.chunks}`);
      for (let t = 0; ; t++) {
        try {
          parts.push((await gasCall({ action: "tebikiChunk", i, updated: info.updated }, 90000)).data);
          break;
        } catch (e) {
          const network = e.name === "AbortError" || e instanceof TypeError;
          if (t >= 2 || !network) throw e;
        }
      }
    }
    receivedTebikiUpdated = info.updated || "";
    await importTebikiPack(parts.join(""));
    return true;
  } catch (e) {
    console.warn("標準施工手引書を受け取れませんでした", e);
    if (!auto) {
      alert(
        e.message === "unauthorized"
          ? "合言葉が違うか、止められています。木村に確認してください。"
          : e.message === "tebiki changed"
          ? "受け取っている途中で、手引書が新しい版に変わりました。もう一度押してください。"
          : /置き場所/.test(e.message)
          ? `手引書を受け取れませんでした（${e.message}）。木村に知らせてください。`
          : "手引書を受け取れませんでした。電波の良い所（Wi-Fi）で、もう一度押してください。続く時は、iPhone の空き容量も確かめてください。"
      );
    } else {
      toast("標準施工手引書は受け取れませんでした。設定からもう一度受け取れます");
    }
    return false;
  } finally {
    setProcessing(false);
    if (tourShown && tourIdx >= 0) renderTourStep();
  }
}

async function importTebikiPack(text) {
  const pack = JSON.parse(text);
  if (!pack || pack.kind !== "genba-tebiki-pack" || !Array.isArray(pack.pages)) throw new Error("not a tebiki pack");
  const recs = [];
  const pages = [];
  const packFigs = pack.figs || {}; // 項目ごとのカードの図（schema 2〜）。pages の外にまとめてある
  for (let i = 0; i < pack.pages.length; i++) {
    const p = pack.pages[i];
    if (i % 4 === 0) setProcessing(true, `標準施工手引書を取り込み中... ${i} / ${pack.pages.length}枚`);
    const img = p.img ? await (await fetch(p.img)).blob() : null;
    const thumb = p.thumb ? await (await fetch(p.thumb)).blob() : img;
    // カードの図・絵も Blob にしてページの記録に置く（meta には鍵だけ）
    const figs = {};
    for (const c of p.cards || []) {
      for (const k of [...(c.figs || []).map((f) => f.k), c.art].filter(Boolean)) {
        if (packFigs[k]) figs[k] = await (await fetch(packFigs[k])).blob();
        delete packFigs[k];
      }
    }
    const { img: _i, thumb: _t, ...meta } = p; // 文字の情報だけを meta に残し、図は Blob にして別に置く
    meta.no = String(meta.no);
    pages.push(meta);
    recs.push({ no: meta.no, img, thumb, figs });
    p.img = p.thumb = null;
  }
  try {
    await dbClear("tebikiPages");
    for (let i = 0; i < recs.length; i += 4) await dbPutMany("tebikiPages", recs.slice(i, i + 4));
    await dbPut("meta", {
      key: "tebiki",
      version: pack.version || "",
      title: pack.title || "標準施工手引書",
      source: pack.source || "",
      builtAt: pack.built_at || "",
      importedAt: new Date().toISOString(),
      schema: pack.schema || 1,
      importedBy: APP_VERSION, // どの版のアプリで取り込んだか（v142 は schema 2 の図を捨てるため、受け取り直しの判断に使う）
      pages,
    });
  } catch (e) {
    await dbDeleteMany("meta", ["tebiki"]).catch(() => {}); // 途中で止まった時に、文字だけ新しい・図は古い、にならないように
    await loadTebikiMeta();
    throw e;
  }
  await loadTebikiMeta();
  try {
    localStorage.setItem(TEBIKI_GOT_KEY, receivedTebikiUpdated || new Date().toISOString());
  } catch (e) {
    /* ignore */
  }
  receivedTebikiUpdated = "";
  toast(`標準施工手引書（${tebikiMeta.version}版・${tebikiMeta.pages.length}枚）を取り込みました`);
  if (!$("settingsView").hidden) renderSettings();
  else if (currentView === "manualView") renderManual();
  else if (currentView === "groupView") renderTebikiRow(groupItems[currentItemIdx]);
}

async function deleteTebiki() {
  if (!confirm("このiPhoneから標準施工手引書を削除しますか？（マニュアル・写真・報告のデータは消えません）")) return;
  await dbClear("tebikiPages");
  await dbDeleteMany("meta", ["tebiki"]);
  await loadTebikiMeta();
  try {
    // 自分で消したので、今配っている版は「受け取り済み」の扱いにする（やることに出続けない。新しい版が出たらまた出る）
    const latest = localStorage.getItem(TEBIKI_LATEST_KEY) || "";
    if (latest) localStorage.setItem(TEBIKI_GOT_KEY, latest);
    else localStorage.removeItem(TEBIKI_GOT_KEY);
  } catch (e) {
    /* ignore */
  }
  toast("標準施工手引書を削除しました");
  renderSettings();
}

function renderTebikiSettings() {
  $("tebikiRowSettings").hidden = !manualMeta; // 手引書はマニュアルの項目と結ぶので、マニュアルがある人だけ
  $("tebikiInfo").textContent = tebikiMeta
    ? `${tebikiMeta.title}（${tebikiMeta.version}版・${tebikiMeta.pages.length}枚）\n取り込み日：${fmtDate(toDateKey(new Date(tebikiMeta.importedAt)))}`
    : "まだ受け取っていません";
  $("receiveTebikiBtn").textContent = tebikiMeta ? "手引書の新しい版を受け取る（約26MB・Wi-Fiで）" : "手引書を受け取る（約26MB・Wi-Fiで）";
  $("receiveTebikiBtn").className = `btn ${gasOn() ? "btnPrimary" : "btnSecondary"}`;
  $("deleteTebikiBtn").hidden = !tebikiMeta;
}

/* ----- 項目の一番下：📘 手引書（N枚） ----- */

async function renderTebikiRow(it) {
  const box = $("tebikiRow");
  if (!box || !it) return;
  const pgs = tebikiPagesForItem(it);
  box.innerHTML = "";
  releaseUrls("tebikiRow");
  if (!pgs.length) return; // 当たる手引書が無い項目には、欄を出さない
  box.innerHTML =
    `<div class="tbRow"><h3>${tebikiBookIcon()}手引書（${pgs.length}枚）</h3><div class="tbRowList">` +
    pgs.map((pg) => `<button class="tbMini" type="button" data-no="${esc(pg.no)}"><img alt=""><span><b>${esc(pg.no)}</b> ${esc(pg.title)}</span></button>`).join("") +
    `</div></div>`;
  box.querySelectorAll(".tbMini").forEach((b) => b.addEventListener("click", () => openTebikiViewer(b.dataset.no)));
  for (const b of box.querySelectorAll(".tbMini")) {
    const rec = await dbGet("tebikiPages", b.dataset.no);
    if (!rec || $("tebikiRow") !== box || !b.isConnected) continue;
    b.querySelector("img").src = blobUrl("tebikiRow", rec.thumb || rec.img);
  }
}

/* ----- 工程タブの入口と、章から見る一覧 ----- */

let tbListFrom = "manual"; // 一覧の「戻る」の行き先（ホームの資料から来た時はホームへ）
function goTebikiList(from) {
  tbListFrom = from === "dash" ? "dash" : "manual";
  $("tbFindInput").value = ""; // 工程タブから入り直す時は、前に打った言葉を消す
  renderTebikiList();
  showView("tebikiListView");
}

async function renderTebikiList() {
  if (!tebikiMeta) return;
  releaseUrls("tebikiList");
  const pages = tebikiMeta.pages;
  let ch = null;
  let html = "";
  for (const pg of pages) {
    if (pg.chapter !== ch) {
      ch = pg.chapter;
      const art = TEBIKI_CH_ART[ch];
      html += art ? `<div class="tbChap hasArt"><img src="${art}" alt="">${esc(ch)}</div>` : `<div class="tbChap">${esc(ch)}</div>`;
    }
    html +=
      `<button class="tbCard" type="button" data-no="${esc(pg.no)}"><img alt="">` +
      `<span><span class="tbNo">${esc(pg.no)}</span><br><span class="tbT">${esc(pg.title)}</span>` +
      (tebikiPoints(pg) ? `<span class="tbPts"><br>${esc(tebikiPoints(pg))}</span>` : "") +
      `</span></button>`;
  }
  const list = $("tebikiChapters");
  list.innerHTML = html;
  list.querySelectorAll(".tbCard").forEach((b) => b.addEventListener("click", () => openTebikiViewer(b.dataset.no)));
  tbApplyFind();
  for (const b of list.querySelectorAll(".tbCard")) {
    const rec = await dbGet("tebikiPages", b.dataset.no);
    if (!rec || !b.isConnected) continue;
    b.querySelector("img").src = blobUrl("tebikiList", rec.thumb || rec.img);
  }
}

// 一覧の「手引書の中を探す」：言葉があれば当たったページだけ（📘の形）、無ければ章ごとの一覧
function tbApplyFind() {
  if (!tebikiMeta) return;
  const q = $("tbFindInput").value.trim();
  const box = $("tebikiFound");
  box.innerHTML = "";
  $("tebikiChapters").hidden = !!q;
  if (!q) {
    $("tebikiListNote").textContent = `製本と同じ並び（章・シート番号の順）です。${tebikiMeta.pages.length}枚。押すとページを開きます。`;
    return;
  }
  const found = searchTebiki(q);
  $("tebikiListNote").textContent = found.length ? "押すと、その言葉がある項目のところが開きます。" : "見つかりませんでした。別の言葉や、短い言葉で試してください。";
  renderTebikiSearch(box, q, found);
}

/* ----- 検索（工程タブの検索ボックスで、手引書の見出しと行も探す） ----- */

function searchTebiki(q) {
  if (!tebikiMeta) return [];
  const k = normText(q);
  if (!k) return [];
  const out = [];
  for (const pg of tebikiMeta.pages) {
    const seen = new Set();
    const hits = [];
    for (const h of pg.heads || []) {
      const n = normText(h.t);
      if (n.includes(k) && !seen.has(n)) {
        seen.add(n);
        hits.push({ t: h.t, head: true });
      }
    }
    for (const l of pg.lines || []) {
      const n = normText(l.t);
      if (n.includes(k) && !seen.has(n)) {
        seen.add(n);
        hits.push({ t: l.t });
      }
    }
    if (hits.length) out.push({ pg, hits });
  }
  return out;
}

const TEBIKI_SEARCH_PAGES = 30; // 1回に出すページ数
const TEBIKI_SEARCH_LINES = 4; // 1ページに出す行数
function renderTebikiSearch(box, q, found) {
  if (!found.length) return;
  const k = normText(q);
  const head = document.createElement("div");
  head.className = "tbSearchHead";
  head.innerHTML = `${tebikiBookIcon()}手引書（${found.length}枚・${found.reduce((a, o) => a + o.hits.length, 0)}か所）`;
  box.appendChild(head);
  found.slice(0, TEBIKI_SEARCH_PAGES).forEach(({ pg, hits }) => {
    const card = document.createElement("div");
    card.className = "tbHit";
    card.innerHTML =
      `<button class="tbHd" type="button" data-no="${esc(pg.no)}"><b>${esc(pg.no)}</b>${esc(pg.title)}<span class="mutedText">（${esc(pg.chapter)}）</span></button>` +
      hits.slice(0, TEBIKI_SEARCH_LINES).map((h) => `<button class="tbLn" type="button" data-no="${esc(pg.no)}" data-line="${esc(h.t)}">${h.head ? "📌 " : ""}${highlight(h.t, k)}</button>`).join("") +
      (hits.length > TEBIKI_SEARCH_LINES ? `<button class="tbLn more" type="button" data-no="${esc(pg.no)}">ほか ${hits.length - TEBIKI_SEARCH_LINES} か所 → ページを開く</button>` : "");
    card.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        if (document.activeElement) document.activeElement.blur();
        openTebikiViewer(b.dataset.no, { term: q, line: b.dataset.line || "" });
      })
    );
    box.appendChild(card);
  });
}

/* ----- 図面を見る画面（全画面） ----- */

let tbCur = null; // 今のページ（meta の pages の1つ）
let tbScale = 1;
let tbTerm = ""; // 色を付ける言葉（検索から開いた時。隣のページでも同じ言葉に色を付ける）
let tbFrom = null; // 戻り先 { view, y }
let tbUrl = ""; // 今の図の object URL
let tbSeq = 0;

function openTebikiViewer(no, opts = {}) {
  if (currentView !== "tebikiView") tbFrom = { view: currentView, y: window.scrollY };
  tbTerm = opts.term || "";
  tbLine = opts.line || "";
  tbUserWhole = false;
  showView("tebikiView"); // 先に出す（図の幅を測るため）
  tbShowPage(no);
}
function closeTebikiViewer() {
  tbSeq++;
  tbCloseFig();
  const f = tbFrom || { view: "manualView", y: 0 };
  tbFrom = null;
  showView(f.view);
  window.scrollTo(0, f.y || 0);
  $("tbImg").removeAttribute("src");
  if (tbUrl) URL.revokeObjectURL(tbUrl); // 見終わったら図のメモリを返す
  tbUrl = "";
  $("tbItems").innerHTML = "";
  releaseUrls("tbItems");
}

/* ----- 項目ごと（カード）⇔ ページ全体（v143） -----
   ページを開いたら、カードがあるページは「項目ごと」（見出し・その項目の図・本文＝原文のまま）。
   検索から開いた時は、言葉が当たった項目のカードまで送る（工事事務 2026-12-06「検索は全体じゃなくてむしろそこの項目の場所」）。
   言葉が図の中の書き込みだけにある時は、その図を持つカードへ。どのカードにも無い時だけ「ページ全体」で色を付ける。
   カードの図を押すと「ページ全体」に切り替え、その図の場所に色を付ける。 */
let tbMode = "items";
let tbLine = ""; // 検索で押した行（最初に開いたページだけ。その行のカードへ送る）
let tbUserWhole = false; // 人が自分で「ページ全体」を選んだ（前後・払いで送っても、ページ全体のままにする）
let tbFigBox = null; // カードの図を押して付けた印（図面の読み込みが後になっても、言葉の印で上書きしない）
function tbHasCards(pg) {
  return !!(pg && Array.isArray(pg.cards) && pg.cards.length);
}
function tbSetMode(m) {
  const has = tbHasCards(tbCur);
  if (!has) m = "whole";
  tbMode = m;
  $("tbSeg").hidden = !has;
  $("tbModeItems").classList.toggle("on", m === "items");
  $("tbModeWhole").classList.toggle("on", m === "whole");
  $("tbItems").hidden = m !== "items";
  $("tbWrap").hidden = m !== "whole";
  if (m === "whole") tbRefit();
}
// 言葉が当たるカードの番号（見出し・本文 → 図の中の書き込み の順に見る）。無ければ -1
function tbHitCard(pg, q, line) {
  const k = normText(q || "");
  if (!k || !tbHasCards(pg)) return -1;
  const inside = (b, f) => {
    const cx = (b[0] + b[2]) / 2,
      cy = (b[1] + b[3]) / 2;
    return f[0] <= cx && cx <= f[2] && f[1] <= cy && cy <= f[3];
  };
  // 押した行があれば、その行を持つカード（本文・見出し → その行の場所を図に含むカード）を先に
  const ln = normText(line || "");
  if (ln) {
    const a = pg.cards.findIndex((c) => [c.t, ...(c.b || [])].some((x) => normText(x) === ln));
    if (a >= 0) return a;
    for (const l of pg.lines || []) {
      if (!l.b || normText(l.t) !== ln) continue;
      const j = pg.cards.findIndex((c) => (c.figs || []).some((f) => inside(l.b, f.box)));
      if (j >= 0) return j;
    }
  }
  const i = pg.cards.findIndex((c) => [c.t, ...(c.b || [])].some((x) => normText(x).includes(k)));
  if (i >= 0) return i;
  for (const l of pg.lines || []) {
    if (!l.b || !normText(l.t).includes(k)) continue;
    const j = pg.cards.findIndex((c) => (c.figs || []).some((f) => inside(l.b, f.box)));
    if (j >= 0) return j;
  }
  return -1;
}
/* 項目の図を押した時（v145）：その図だけを図面の画面に出して、拡大して見られるようにする（図は元の CAD から作った線＝SVG
   なので、拡大してもぼやけない）。上の帯の「ページのどこか見る」で、ページ全体に戻してその図の場所に色を付ける。 */
let tbItemFigs = {}; // 今のページのカードの図（鍵 → Blob）
let tbFigOpen = null; // 開いている図 { box }
let tbFigUrl = "";
function tbOpenFig(f, title, blob) {
  if (!blob) return tbShowWholeAt(f.box); // 図が無い（古い手引書）時は、今までどおりページ全体に印
  tbFigOpen = { box: f.box };
  tbFigBox = null;
  tbScale = 1;
  tbSetMode("whole");
  $("tbModeWhole").classList.remove("on"); // 「ページ全体」ではない（図だけ）
  if (tbFigUrl) URL.revokeObjectURL(tbFigUrl);
  tbFigUrl = URL.createObjectURL(blob);
  tbMarkBoxes([]);
  $("tbImg").src = tbFigUrl;
  $("tbFigTtl").textContent = `${title}（指で広げて拡大）`;
  $("tbFigBar").hidden = false;
  $("tbPaper").classList.add("figOpen");
  $("tbPaper").style.width = $("tbStage").clientWidth + "px";
  $("tbStage").scrollTo(0, 0);
}
// 図を閉じて、ページの図面に戻す（box があればその場所に印を付けて送る）
function tbCloseFig() {
  if (!tbFigOpen) return;
  tbFigOpen = null;
  $("tbFigBar").hidden = true;
  $("tbPaper").classList.remove("figOpen");
  if (tbUrl) $("tbImg").src = tbUrl;
  if (tbFigUrl) {
    const u = tbFigUrl;
    setTimeout(() => URL.revokeObjectURL(u), 3000);
  }
  tbFigUrl = "";
}
function tbShowWholeAt(box) {
  tbCloseFig();
  tbScale = 1;
  tbFigBox = box;
  tbSetMode("whole");
  tbMarkBoxes([box]);
  const paper = $("tbPaper");
  requestAnimationFrame(() => {
    $("tbStage").scrollLeft = 0;
    $("tbStage").scrollTop = Math.max(0, box[1] * paper.clientHeight - 40);
  });
}

async function tbRenderItems(cur, hit, seq) {
  const box = $("tbItems");
  releaseUrls("tbItems");
  const k = normText(tbTerm || "");
  const tx = (s) => (k ? highlight(String(s || ""), k) : esc(s || ""));
  box.innerHTML =
    cur.cards
      .map(
        (c, i) =>
          `<div class="tbIc${i === hit ? " hit" : ""}" data-i="${i}"><h3>${tx(c.t)}</h3>` +
          (c.art ? `<div class="tbArt"><img data-k="${esc(c.art)}" alt=""><span>イメージ。寸法・位置は図面で</span></div>` : "") +
          (c.figs || []).map((f, j) => `<button class="tbFig" type="button" data-i="${i}" data-j="${j}"><img data-k="${esc(f.k)}" alt=""><em>ページで見る</em></button>`).join("") +
          ((c.b || []).length ? `<div class="tbTx">${c.b.map((x) => `<p>${tx(x)}</p>`).join("")}</div>` : "") +
          `</div>`
      )
      .join("") + `<div class="tbSrc">出典：${esc(tebikiMeta.title)}（${esc(tebikiMeta.version)}）${esc(cur.no)}。正しいのは図面（ページ全体）です。</div>`;
  box.scrollTop = 0;
  box.querySelectorAll(".tbFig").forEach((b) =>
    b.addEventListener("click", () => {
      const c = cur.cards[+b.dataset.i];
      const f = c.figs[+b.dataset.j];
      tbOpenFig(f, c.t, tbItemFigs[f.k]);
    })
  );
  tbItemFigs = {};
  const rec = await dbGet("tebikiPages", cur.no);
  if (seq !== tbSeq) return;
  tbItemFigs = (rec && rec.figs) || {};
  const imgs = [...box.querySelectorAll("img[data-k]")];
  imgs.forEach((im) => {
    const bl = rec && rec.figs && rec.figs[im.dataset.k];
    if (bl) im.src = blobUrl("tbItems", bl);
    else im.closest(".tbFig, .tbArt")?.remove(); // 図が無い（古いパック）時は枠ごと出さない
  });
  if (hit < 0) return;
  // 当たったカードの上の図が読み込まれてから送る（読み込みで高さが変わるため）
  const el = box.querySelector(`.tbIc[data-i="${hit}"]`);
  const above = imgs.filter((im) => im.isConnected && el && el.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_PRECEDING);
  await Promise.all(above.map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
  if (seq === tbSeq && el) box.scrollTop = Math.max(0, el.offsetTop - box.offsetTop - 8);
}

function tbSetScale(s, cx, cy) {
  const stage = $("tbStage"),
    paper = $("tbPaper");
  const old = tbScale;
  tbScale = Math.min(6, Math.max(1, s));
  const rect = stage.getBoundingClientRect();
  cx = cx ?? rect.width / 2;
  cy = cy ?? rect.height / 2;
  const px = (stage.scrollLeft + cx) / old,
    py = (stage.scrollTop + cy) / old;
  paper.style.width = stage.clientWidth * tbScale + "px";
  stage.scrollLeft = px * tbScale - cx;
  stage.scrollTop = py * tbScale - cy;
}
function tbRefit() {
  const stage = $("tbStage"),
    paper = $("tbPaper");
  const fx = paper.clientWidth ? stage.scrollLeft / paper.clientWidth : 0,
    fy = paper.clientHeight ? stage.scrollTop / paper.clientHeight : 0;
  paper.style.width = stage.clientWidth * tbScale + "px";
  stage.scrollLeft = fx * paper.clientWidth;
  stage.scrollTop = fy * paper.clientHeight;
}
// 拡大はせず、全体表示のまま色だけ付ける
function tbMarkBoxes(list) {
  const paper = $("tbPaper");
  paper.querySelectorAll(".tbBox").forEach((x) => x.remove());
  const pad = 0.004;
  for (const b of list) {
    const box = document.createElement("div");
    box.className = "tbBox";
    Object.assign(box.style, { left: (b[0] - pad) * 100 + "%", top: (b[1] - pad) * 100 + "%", width: (b[2] - b[0] + pad * 2) * 100 + "%", height: (b[3] - b[1] + pad * 2) * 100 + "%" });
    paper.appendChild(box);
  }
}
// 言葉：そのページの、その言葉を含む行すべてに色を付ける（行に無く、見出しの枠にだけある時は見出しの枠に）
function tbMarkTerm(q) {
  const k = normText(q || "");
  if (!k || !tbCur) return tbMarkBoxes([]);
  let boxes = (tbCur.lines || []).filter((l) => l.b && normText(l.t).includes(k)).map((l) => l.b);
  if (!boxes.length) boxes = (tbCur.heads || []).filter((h) => h.at && normText(h.t).includes(k)).map((h) => h.at);
  tbMarkBoxes(boxes);
}

async function tbShowPage(no, opts = {}) {
  const pages = tebikiMeta.pages;
  const cur = pages.find((p) => p.no === String(no));
  if (!cur) return;
  tbCur = cur;
  const seq = ++tbSeq;
  const i = pages.indexOf(cur),
    pv = pages[i - 1],
    nx = pages[i + 1];
  $("tbTtl").innerHTML = `${esc(cur.no)}　${esc(cur.title)}<small>${esc(cur.chapter)}・手引書 ${esc(tebikiMeta.version)}</small>`;
  $("tbPrev").textContent = pv ? `‹ ${pv.no} ${pv.title}` : "";
  $("tbNext").textContent = nx ? `${nx.no} ${nx.title} ›` : "";
  $("tbPrev").disabled = !pv;
  $("tbNext").disabled = !nx;
  $("tbPrev").onclick = () => pv && tbShowPage(pv.no, { step: true });
  $("tbNext").onclick = () => nx && tbShowPage(nx.no, { step: true });
  $("tbPaper").querySelectorAll(".tbBox").forEach((x) => x.remove());
  // 項目ごとが出せるページは項目ごと。言葉がどのカードにも当たらない時だけページ全体（色を付けて見せる）
  if (opts.step) tbLine = "";
  tbCloseFig();
  tbFigBox = null;
  const hit = tbHitCard(cur, tbTerm, tbLine);
  const tk = normText(tbTerm || "");
  const termOnPage = !!tk && [...(cur.lines || []), ...(cur.heads || [])].some((l) => normText(l.t).includes(tk)); // 隣のページへ送った時、言葉が無いページは項目ごとのまま
  tbSetMode(tbHasCards(cur) && !(termOnPage && hit < 0) && !(opts.step && tbUserWhole) ? "items" : "whole");
  if (tbHasCards(cur)) tbRenderItems(cur, hit, seq);
  else {
    $("tbItems").innerHTML = "";
    releaseUrls("tbItems");
  }
  const stage = $("tbStage");
  tbScale = 1;
  $("tbPaper").style.width = stage.clientWidth + "px";
  stage.scrollTo(0, 0);
  const rec = await dbGet("tebikiPages", cur.no);
  if (seq !== tbSeq) return; // 読んでいる間に別のページへ移った
  const img = $("tbImg");
  const old = tbUrl;
  tbUrl = rec && rec.img ? URL.createObjectURL(rec.img) : "";
  const go = () => {
    if (seq !== tbSeq || tbFigOpen) return; // 図を開いている間（図の読み込みでも呼ばれる）は印を付けない
    if (tbFigBox) tbMarkBoxes([tbFigBox]);
    else if (tbTerm) tbMarkTerm(tbTerm);
  };
  img.onload = go;
  if (tbUrl) img.src = tbUrl;
  else img.removeAttribute("src");
  if (old) setTimeout(() => URL.revokeObjectURL(old), 3000);
  if (img.complete && tbUrl) go();
}

function initTebikiViewer() {
  $("tebikiListBackBtn").innerHTML = icon(ICONS.back, 26);
  $("tebikiListBackBtn").addEventListener("click", () => (tbListFrom === "dash" ? goDash() : goManual()));
  $("tbClose").addEventListener("click", closeTebikiViewer);
  $("tbModeItems").addEventListener("click", () => {
    tbCloseFig();
    tbUserWhole = false;
    tbSetMode("items");
  });
  $("tbFigPage").addEventListener("click", () => tbFigOpen && tbShowWholeAt(tbFigOpen.box));
  $("tbModeWhole").addEventListener("click", () => {
    tbCloseFig();
    tbUserWhole = true;
    tbFigBox = null;
    tbSetMode("whole");
    if (tbTerm) tbMarkTerm(tbTerm);
    else tbMarkBoxes([]);
  });
  // iPhone を横・縦にしたら、その向きの幅いっぱいに合わせ直す（iOS は回転の後に resize が来る）
  let refitTimer = null;
  window.addEventListener("resize", () => {
    if (currentView !== "tebikiView") return;
    clearTimeout(refitTimer);
    refitTimer = setTimeout(tbRefit, 150);
  });
  $("tbFindInput").addEventListener("input", tbApplyFind);
  $("tbFindInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("tbFindInput").blur();
  });
  $("receiveTebikiBtn").addEventListener("click", () => receiveTebikiViaGas(false));
  $("deleteTebikiBtn").addEventListener("click", deleteTebiki);
  const stage = $("tbStage"),
    paper = $("tbPaper");
  $("tbZin").addEventListener("click", () => tbSetScale(tbScale * 1.6));
  $("tbZout").addEventListener("click", () => tbSetScale(tbScale / 1.6));
  $("tbZfit").addEventListener("click", () => {
    tbSetScale(1);
    stage.scrollTo(0, 0);
  });
  paper.addEventListener("dblclick", (e) => {
    const r = stage.getBoundingClientRect();
    tbSetScale(tbScale > 1.5 ? 1 : 2.8, e.clientX - r.left, e.clientY - r.top);
  });
  // 拡大していない時は、左右に払うと隣のページへ
  let sw = null;
  stage.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 1 && tbScale <= 1.05) sw = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      else sw = null;
    },
    { passive: true }
  );
  stage.addEventListener("touchend", (e) => {
    if (!sw) return;
    const t = e.changedTouches[0],
      dx = t.clientX - sw.x,
      dy = t.clientY - sw.y;
    sw = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? $("tbNext") : $("tbPrev")).click();
  });
  // 2本指で拡大
  let pinch = null;
  stage.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 2) {
        const [a, c] = e.touches;
        pinch = { d: Math.hypot(a.clientX - c.clientX, a.clientY - c.clientY), s: tbScale };
        sw = null;
      }
    },
    { passive: true }
  );
  stage.addEventListener(
    "touchmove",
    (e) => {
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        const [a, c] = e.touches;
        const r = stage.getBoundingClientRect();
        tbSetScale((pinch.s * Math.hypot(a.clientX - c.clientX, a.clientY - c.clientY)) / pinch.d, (a.clientX + c.clientX) / 2 - r.left, (a.clientY + c.clientY) / 2 - r.top);
      }
    },
    { passive: false }
  );
  stage.addEventListener("touchend", () => (pinch = null));
  stage.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        const r = stage.getBoundingClientRect();
        tbSetScale(tbScale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top);
      }
    },
    { passive: false }
  );
}

/* ---------- 設定 ---------- */

const USER_NAME_KEY = "genba-photo-user-name"; // 苗字（記録・やりとり・見守りで人を見分けるのに使う）
const USER_GIVEN_KEY = "genba-photo-user-given"; // 名前（任意。報告に「フルネーム」として添えるだけ）
function fullName() {
  return [getSetting(USER_NAME_KEY), getSetting(USER_GIVEN_KEY)].filter(Boolean).join(" ");
}
const BOX_EMAIL_KEY = "genba-photo-box-email";

function getSetting(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch (e) {
    return "";
  }
}
function setSetting(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    /* ignore */
  }
}

// この端末の番号（同じ名前の人がいても、管理者側で送り手を区別できるように）
const DEVICE_ID_KEY = "genba-photo-device-id";
function deviceId() {
  let v = getSetting(DEVICE_ID_KEY);
  if (!v) {
    v = newId();
    setSetting(DEVICE_ID_KEY, v);
  }
  return v;
}

function getBoxEmail() {
  return BOX_UPLOAD_EMAIL || getSetting(BOX_EMAIL_KEY);
}

async function copyBoxEmail() {
  const email = getBoxEmail();
  if (!email) {
    toast("先にBoxのアップロード用アドレスを入力してください");
    return;
  }
  try {
    await navigator.clipboard.writeText(email);
    toast("アドレスをコピーしました");
  } catch (e) {
    toast("コピーできませんでした");
  }
}

async function renderSettings() {
  renderBrand();
  const bk = getBackupOpts();
  $("bkSites").checked = bk.sites;
  $("bkChecks").checked = bk.checks;
  $("bkPhotos").checked = bk.photos;
  updateBackupNote();
  $("tourAlwaysChk").checked = getSetting(TOUR_ALWAYS_KEY) === "1";
  $("custOfferChk").checked = getSetting(CUST_OFFER_KEY) !== "0";
  $("userNameInput").value = getSetting(USER_NAME_KEY);
  $("userGivenInput").value = getSetting(USER_GIVEN_KEY);
  $("boxEmailInput").value = getBoxEmail();
  $("boxEmailInput").readOnly = !!BOX_UPLOAD_EMAIL;
  $("versionInfo").textContent = `バージョン ${APP_VERSION}`;
  $("manualInfo").textContent = manualMeta
    ? `${manualMeta.title}（${manualMeta.version}版・${manualMeta.items.length}項目）
取り込み日：${fmtDate(toDateKey(new Date(manualMeta.importedAt)))}`
    : "まだ取り込まれていません";
  $("deleteManualBtn").hidden = !manualMeta;
  $("importManualBtn").textContent = "ファイルから取り込む";
  $("receiveManualBtn").textContent = manualMeta ? "合言葉で新しい版を受け取る" : "合言葉で受け取る";
  $("receiveManualBtn").className = `btn ${gasOn() ? "btnPrimary" : "btnSecondary"}`;
  renderTebikiSettings();
  const info = $("storageInfo");
  const photos = await dbGetAll("photos");
  const sites = await getSites();
  const pages = await dbGetAll("manualPages");
  const mb = (n) => (n / 1048576).toFixed(n < 10485760 ? 1 : 0);
  const bySite = {};
  photos.forEach((p) => {
    const s = (bySite[p.siteId] = bySite[p.siteId] || { n: 0, bytes: 0 });
    s.n++;
    s.bytes += (p.blob ? p.blob.size : 0) + (p.thumb ? p.thumb.size : 0);
  });
  const photoBytes = Object.values(bySite).reduce((t, s) => t + s.bytes, 0);
  const manualBytes = pages.reduce((t, p) => t + (p.blob ? p.blob.size : 0), 0);
  let html = `<div class="stoRow total"><span>写真 ${photos.length}枚</span><b>${mb(photoBytes)}MB</b></div>`;
  sites
    .filter((x) => bySite[x.id])
    .sort((a, b) => bySite[b.id].bytes - bySite[a.id].bytes)
    .forEach((x) => {
      html += `<div class="stoRow"><span>${esc(x.name)}${x.archived ? '<span class="badge badgeMuted">完工</span>' : ""}　${bySite[x.id].n}枚</span><b>${mb(bySite[x.id].bytes)}MB</b></div>`;
    });
  html += `<div class="stoRow total"><span>マニュアル（${pages.length}ページ）</span><b>${mb(manualBytes)}MB</b></div>`;
  if (navigator.storage && navigator.storage.estimate) {
    const est = await navigator.storage.estimate();
    html += `<div class="stoRow total"><span>アプリ全体（見積もり）</span><b>${mb(est.usage || 0)}MB</b></div>`;
  }
  if (navigator.storage && navigator.storage.persisted && (await navigator.storage.persisted())) html += `<div class="hint">自動削除の対象外になっています</div>`;
  html += `<div class="hint">写真1枚は約0.3〜0.4MB（撮った写真を縮めて保存しています）。</div>`;
  info.innerHTML = html;
}

/* ---------- 会社ロゴ ---------- */
// ロゴは社内データなのでアプリ本体には持たず、マニュアルパックの branding から表示する

function brandLogoHtml(b) {
  return (
    `<div class="brandLogo">` +
    (b.mark ? `<img class="mark" src="${esc(b.mark)}" alt="">` : "") +
    (b.wordmark ? `<img class="wordmark" src="${esc(b.wordmark)}" alt="${esc(b.company || "")}">` : esc(b.company || "")) +
    `</div>`
  );
}

function renderBrand() {
  const b = manualMeta && manualMeta.branding;
  const footer = $("brandFooter");
  const about = $("aboutBrand");
  footer.hidden = about.hidden = !b;
  if (!b) return;
  footer.innerHTML = `<span>提供</span>${brandLogoHtml(b)}`;
  about.innerHTML = brandLogoHtml(b);
}

/* ---------- ホーム ---------- */
// ホームの役割：担当現場を全部見渡して、今どこまで進んでいて、次に何をすればいいかが3秒で分かること。
// 6工程の一覧は工程タブ、写真は写真タブ、報告は報告タブ。ホームは「現在地」と「やること」だけを出す

// チェックポイントを1つでも付けたか（事前準備は除く）
function checksStarted(rec) {
  return !!rec && Object.keys(rec.marks || {}).some((k) => k.startsWith("checks|"));
}

// 1つの現場の様子（6工程の進み具合・今の工程・撮り忘れ・報告日・未読の返信）
async function siteSummary(site) {
  const recs = Object.fromEntries((await dbGetAll("checks", "siteId", site.id)).map((r) => [r.itemId, r]));
  const photos = await getSitePhotos(site.id);
  const recPhotos = {};
  photos
    .filter(isRecordPhoto)
    .sort((a, b) => (a.takenAt < b.takenAt ? -1 : 1))
    .forEach((p) => (recPhotos[`${p.itemId}|${p.checkKey}`] = p));
  const start = site.startGroup || 0; // 記録を始めた工程。これより前は「導入前」
  const groups = GROUPS.map((g, i) => Object.assign(groupProgress(g, recs, recPhotos, { site }), { pre: i < start }));
  let cur = start;
  groups.forEach((x, i) => {
    if (x.checksDone > 0 && i > cur) cur = i;
  });
  const total = groups.filter((x) => !x.pre).reduce((t, x) => ({ c: t.c + x.checks, d: t.d + x.checksDone }), { c: 0, d: 0 });
  const preCats = new Set(GROUPS.slice(0, start).flatMap((g) => g.cats));
  // 撮り忘れ：チェックポイントを始めた項目の「写真要」で、品質写真がまだ無いもの（事前準備のチェックは着手前なので数えない）
  const missing = [];
  if (manualMeta)
    allManualItems().forEach((it) => {
      const rec = recs[it.id];
      if (preCats.has(it.cat) || !rec || rec.na || !checksStarted(rec)) return;
      ((it.text && it.text.checks) || []).forEach((c) => {
        const k = checkKey("checks", c);
        if (c.photo === "要" && !recPhotos[`${it.id}|${k}`] && !othersWithPhoto(site, it.id, k).length && !photoSkipped(rec, k) && !isNaCheck(rec, k)) missing.push(it);
      });
    });
  const week = reportWeek(site, await dbGetAll("reports", "siteId", site.id));
  const reportDue = week.state === "open" || week.state === "late";
  const overdue = week.missed > 0;
  const unread = Object.values(recs).reduce((n, r) => n + (r.notes || []).reduce((m, x) => m + (x.replies || []).filter((y) => !y.readAt).length, 0), 0);
  const cover = await getCover(site.id);
  return {
    cover, site, groups, cur, pct: total.c ? Math.round((total.d / total.c) * 100) : 0, missing, reportDue, overdue, week, unread, recs };
}

function siteThumbHtml(sm) {
  return sm.cover
    ? `<img src="${blobUrl("dash", sm.cover.thumb)}" alt="">`
    : `<img class="mockArt" src="${siteKindOf(sm.site).art}" alt="">`;
}

function siteMetaText(site) {
  const parts = [];
  if (site.koujiNo) parts.push("No." + esc(site.koujiNo));
  if ((site.members || []).length) parts.push("担当：" + esc(site.members.join("・")));
  return parts.length ? parts.join('<span class="sep">｜</span>') : `<span class="warnInline" data-editsite="${esc(site.id)}">工事番号・担当者を登録する ›</span>`;
}

// 6工程の現在地。済んだ工程は薄い緑、今の工程は濃い緑
function stepDots(sm, withLabels) {
  return (
    `<span class="dashSteps${withLabels ? " labels" : ""}">` +
    GROUPS.map((g, i) => {
      const x = sm.groups[i];
      const done = x.pre || (x.checks && x.checksDone >= x.checks);
      return `<span class="dashStep${i === sm.cur ? " cur" : done ? " done" : ""}${x.pre ? " pre" : ""}"><span class="dot"></span>${withLabels || i === sm.cur ? `<span class="lbl">${esc(g.name)}</span>` : ""}</span>`;
    }).join("") +
    `</span>`
  );
}

async function renderDash() {
  const gen = ++renderGen.dash;
  renderBrand();
  releaseUrls("dash");
  const current = await refreshSites();
  const sites = (await getSites()).filter((x) => !x.archived).sort((a, b) => isPaused(a) - isPaused(b));
  const box = $("dashSiteCard");
  $("dashSiteCount").textContent = sites.length ? `（${sites.length}件）` : "";
  const sums = await Promise.all(sites.map(siteSummary));
  const unread = await unreadReplies();
  if (gen !== renderGen.dash) return; // 後から始まった描き直しに任せる
  const curSum = current ? sums.find((x) => x.site.id === current.id) : null;
  if (current) await loadSiteChecks();

  // ---- 担当現場 ----
  box.innerHTML = "";
  if (!sites.length) {
    box.innerHTML =
      `<button class="curSiteCard empty"><span class="curSiteIcon">${icon(ICONS.building, 24)}</span>` +
      `<span class="curSiteText"><span class="curSiteName">担当現場を登録しましょう</span><span class="curSiteMeta">タップして現場名・工事番号・担当者を登録します</span></span>` +
      `<span class="siteSwitch">${icon(ICONS.plus, 18)}追加</span></button>`;
    box.firstElementChild.addEventListener("click", addSite);
  } else {
    if (curSum) {
      const b = document.createElement("button");
      const paused = isPaused(current);
      const pz = paused ? (current.pauses || []).find((p) => !p.to) : null;
      b.className = "dashSiteMain" + (paused ? " paused" : "");
      b.innerHTML =
        `<span class="dsmTop"><span class="pill pillGreen">今の現場</span>${paused ? `<span class="pill pillMuted">休工中（${fmtDate(pz.from)}〜）</span>` : ""}` +
        `<span class="pauseBtn${paused ? " on" : ""}" data-pause="1" role="button">${paused ? "再開する" : "休工"}</span></span>` +
        `<span class="dsmRow"><span class="dsThumb big">${siteThumbHtml(curSum)}</span><span class="dsText"><span class="dsName">${esc(current.name)}</span>` +
        `<span class="dsMeta">${siteMetaText(current)}</span></span><span class="chev">${icon(ICONS.chevron, 20)}</span></span>` +
        stepDots(curSum, true) +
        `<span class="dsProg"><span class="dsProgLabel">チェック進み具合</span><b>${curSum.pct}</b><span class="pctMark">%</span><span class="tileBar"><span style="width:${curSum.pct}%"></span></span></span>`;
      // 今の工程の最初の項目を開く（「未登録」の文字を押した時は、現場の情報の変更）
      b.addEventListener("click", (e) => {
        if (e.target.closest("[data-editsite]")) editSiteInfo(current);
        else if (e.target.closest("[data-pause]")) togglePause(current);
        else openGroup(GROUPS[curSum.cur].id);
      });
      box.appendChild(b);
    }
    sums
      .filter((x) => !current || x.site.id !== current.id)
      .forEach((sm) => {
        const b = document.createElement("button");
        const paused = isPaused(sm.site);
        b.className = "dashSiteRow" + (paused ? " paused" : "");
        const alert = !paused && (sm.unread || sm.reportDue || sm.overdue || sm.missing.length);
        b.innerHTML =
          `<span class="dsThumb">${siteThumbHtml(sm)}</span><span class="dsText"><span class="dsName">${esc(sm.site.name)}${alert ? '<span class="redDot"></span>' : ""}${paused ? '<span class="pill pillMuted">休工中</span>' : ""}</span>` +
          `<span class="dsMeta">${siteMetaText(sm.site)}</span></span>${stepDots(sm, false)}<span class="chev">${icon(ICONS.chevron, 18)}</span>`;
        b.addEventListener("click", async (e) => {
          if (e.target.closest("[data-editsite]")) return editSiteInfo(sm.site);
          await setCurrentSite(sm.site.id);
          toast(`今の現場を「${sm.site.name}」にしました`);
        });
        box.appendChild(b);
      });
    const add = document.createElement("button");
    add.className = "dashAddSite";
    add.innerHTML = `${icon(ICONS.plus, 16)}現場を追加`;
    add.addEventListener("click", addSite);
    box.appendChild(add);
  }

  // ---- やること（その時に必要なものだけ） ----
  // 行の頭に「どの現場の話か」を出す（site: 現場 / 現場名の文字 / "全体"）。1現場だけの人にも出す（全体の話と見分けるため）
  const todo = [];
  const siteNameOf = (id) => (sites.find((x) => x.id === id) || {}).name || "";
  if (manualUpdateAvailable())
    todo.push({ site: "全体", icon: ICONS.book || ICONS.list, cls: "wood", html: `マニュアルの新しい版があります <b class="em">受け取る</b>`, go: () => openSettings() });
  if (tebikiUpdateAvailable())
    todo.push({ site: "全体", icon: ICONS.book || ICONS.list, cls: "wood", html: `${tebikiMeta ? "標準施工手引書の新しい版があります" : "標準施工手引書が配られています"} <b class="em">受け取る</b>`, go: () => openSettings() });
  const offers = await pendingSharedOffers();
  if (gen !== renderGen.dash) return; // 後から始まった描き直しに任せる
  offers.forEach((o) =>
    todo.push({ site: o.name, icon: ICONS.building, cls: "wood", html: `${esc(o.owner)}さんが登録した現場の担当者に入っています <b class="em">追加する</b>`, go: () => openSharedOffer(o) })
  );
  if (unread.length) {
    const ids = [...new Set(unread.map((u) => u.rec.siteId))];
    todo.push({ site: ids.length === 1 ? siteNameOf(ids[0]) : `${ids.length}現場`, icon: ICONS.reply, cls: "green", html: `上司からの返信 <b class="em">${unread.length}件</b>`, go: () => openReplyItem(unread[0].rec) });
  }
  // 返事待ちのやりとり（古い順に2件まで）
  const waits = pendingContacts(sums);
  waits.slice(0, 2).forEach(({ site, rec, n }) =>
    todo.push({
      site: site.name,
      icon: ICONS.reply,
      cls: "wood",
      html: `返事待ち：${esc(n.text)}<small>${esc(n.contact.who)}・${esc(fmtDate(toDateKey(new Date(n.at))))}から</small>`,
      go: async () => {
        if (site.id !== currentSiteId) await setCurrentSite(site.id);
        const it = allManualItems().find((x) => x.id === rec.itemId);
        if (it) {
          currentMTab = "check";
          await openGroup(groupOfProcess(it.cat).id, it.id);
          setTimeout(() => $("memoSection") && $("memoSection").scrollIntoView({ block: "start", behavior: "smooth" }), 300);
        }
      },
    })
  );
  if (waits.length > 2) todo.push({ site: "全体", icon: ICONS.reply, cls: "muted", html: `ほかの返事待ち <b>${waits.length - 2}件</b>`, go: () => toast("返事待ちは、それぞれの項目の「気づき・疑問メモ」に出ています") });
  // 口頭で答えてもらった疑問：答えのメモ待ち（1行にまとめる。メモする・「今回はメモしない」を選ぶまで消えない。催促の通知は出さない）
  const oralWaits = pendingOralMemos(sums);
  if (oralWaits.length) {
    const oralSites = [...new Set(oralWaits.map((x) => x.site.id))];
    todo.push({
      site: oralSites.length === 1 ? siteNameOf(oralSites[0]) : `${oralSites.length}現場`,
      icon: ICONS.edit || ICONS.reply,
      cls: "wood",
      html: `口頭で答えてもらった疑問：答えのメモ待ち <b class="em">${oralWaits.length}件</b>`,
      go: async () => {
        const w = oralWaits[0];
        if (w.site.id !== currentSiteId) await setCurrentSite(w.site.id);
        const it = allManualItems().find((x) => x.id === w.rec.itemId);
        if (!it) return toast("この項目はマニュアルに見つかりませんでした");
        currentMTab = "check";
        await openGroup(groupOfProcess(it.cat).id, it.id);
        setTimeout(() => {
          const el = document.querySelector(`[data-noteid="${CSS.escape(w.n.id)}"]`) || $("memoSection");
          if (el) el.scrollIntoView({ block: "start", behavior: "smooth" });
        }, 300);
      },
    });
  }
  // 打合せの宿題（期限の近い順に3件まで）
  const tasks = openTasks(sites);
  tasks.slice(0, 3).forEach(({ s, t }) =>
    todo.push({ site: s.name, icon: ICONS.checkSquare, cls: "green", html: `打合せの宿題：${esc(t.text)}<small>${taskDueHtml(t)}</small>`, go: () => openTaskSheet(s, t) })
  );
  if (tasks.length > 3) todo.push({ site: "全体", icon: ICONS.checkSquare, cls: "muted", html: `ほかの宿題 <b>${tasks.length - 3}件</b>`, go: () => openTaskList(sites) });
  const due = sums.filter((x) => x.reportDue);
  due.forEach((x) =>
    todo.push({
      site: x.site.name,
      img: "art/report-icon.webp?v=1",
      cls: "wood",
      html:
        x.week.state === "late"
          ? `報告の期限は<b class="em">今日</b>です（${x.week.isPrev ? "先週" : "今週"}の分）<small>${fmtDate(x.week.mon)}〜${fmtDate(x.week.sat)}</small>`
          : `${x.week.isPrev ? "先週" : "今週"}の報告：<b class="em">未送信</b>（${fmtDate(x.week.due)}まで）<small>${fmtDate(x.week.mon)}〜${fmtDate(x.week.sat)}</small>`,
      go: async () => {
        if (x.site.id !== currentSiteId) await setCurrentSite(x.site.id);
        goReport();
      },
    })
  );
  sums
    .filter((x) => x.overdue)
    .forEach((x) =>
      todo.push({
        site: x.site.name,
        img: "art/report-icon.webp?v=1",
        cls: "wood",
        html: `報告が <b class="em">${x.week.missed}週分</b> 遅れています`,
        go: async () => {
          if (x.site.id !== currentSiteId) await setCurrentSite(x.site.id);
          goReport();
        },
      })
    );
  if (curSum && curSum.missing.length && !isPaused(current))
    todo.push({
      site: current.name,
      icon: ICONS.camera,
      cls: "blue",
      html: `撮り忘れの品質写真 <b class="em">${curSum.missing.length}件</b>`,
      go: () => openRequired("missing"),
    });
  // 合言葉を入れている人は返信・宿題が自動で届くので、Box から取り込む案内は合言葉が無い人だけ
  if (!unread.length && !gasOn()) todo.push({ site: "全体", icon: ICONS.reply, cls: "muted", html: `上司からの返信・宿題を取り込む<small>Box の「返信」フォルダから</small>`, pick: true });
  const todoBox = $("dashTodo");
  todoBox.innerHTML = "";
  if (todo.length === 1 && todo[0].pick) {
    const n = document.createElement("div");
    n.className = "dashNone";
    n.textContent = "今やることはありません";
    todoBox.appendChild(n);
  }
  todo.forEach((x) => {
    const b = document.createElement("button");
    b.className = "dashRow" + (x.pick ? " sub" : "");
    const tag = x.site ? `<span class="todoSite${x.site === "全体" ? " all" : ""}">${x.site === "全体" ? "全体" : icon(ICONS.building, 11) + esc(x.site)}</span>` : "";
    b.innerHTML = `<span class="dashIcon ${x.cls}">${x.img ? `<img src="${x.img}" alt="">` : icon(x.icon, 22)}</span><span class="dashRowText">${tag}${x.html}</span><span class="chev">${icon(ICONS.chevron, 18)}</span>`;
    // 返信の取り込みはファイル選択を開くので、タップの中で同期的に呼ぶ（iPhone）
    b.addEventListener("click", () => (x.pick ? $("replyInput").click() : x.go()));
    todoBox.appendChild(b);
  });

  // ---- 次に見る項目（いつも出る） ----
  const nextBox = $("dashNext");
  nextBox.innerHTML = "";
  // 続きからは「今の現場」で最後に見ていた項目（現場ごとに覚えている。工程タブの「続きから」と同じ）
  const lastId = manualMeta && currentSiteId ? lastItemOf(currentSiteId, "_last") : null;
  const recent = lastId ? [manualMeta.items.find((x) => x.id === lastId)].filter(Boolean) : [];
  const rows = [];
  if (recent[0]) rows.push({ icon: ICONS.play, cls: "green", label: "続きから", it: recent[0] });
  const all = allManualItems();
  const from = recent[0] ? all.findIndex((x) => x.id === recent[0].id) + 1 : 0;
  const isDone = (it) => {
    const rec = siteCheckRecs[it.id];
    if (rec && rec.na) return true;
    if (noCheckItem(it)) return isMarkedHere(rec, it.id, ITEM_DONE_KEY);
    const all = (it.text && it.text.checks) || [];
    const cs = all.filter((c) => !isNaCheck(rec, checkKey("checks", c)));
    return all.length > 0 && cs.every((c) => isMarkedHere(rec, it.id, checkKey("checks", c)));
  };
  const preCats = new Set(GROUPS.slice(0, (current && current.startGroup) || 0).flatMap((g) => g.cats));
  const next = all.slice(from).find((it) => !preCats.has(it.cat) && !isDone(it));
  if (next) {
    const prep = ((next.text && next.text.prep) || []).length;
    rows.push({ icon: ICONS.report, cls: "wood", label: "次の項目", it: next, extra: prep ? `（事前準備 ${prep}件）` : "" });
  }
  if (!rows.length) nextBox.innerHTML = `<div class="dashNone">${manualMeta ? "工程タブから項目を開くと、ここに続きが出ます" : "設定からマニュアルを取り込むと、ここに項目が出ます"}</div>`;
  rows.forEach((x) => {
    const b = document.createElement("button");
    b.className = "dashRow";
    b.innerHTML = `<span class="dashIcon ${x.cls}">${icon(x.icon, 22)}</span><span class="dashRowText">${x.label}：${esc(x.it.name)}${x.extra || ""}</span><span class="chev">${icon(ICONS.chevron, 18)}</span>`;
    b.addEventListener("click", () => openGroup(groupOfProcess(x.it.cat).id, x.it.id));
    nextBox.appendChild(b);
  });
  renderDashShiryo();
  fitNames();
}

// ---- 資料（今は標準施工手引書だけ。会社の資料が増えたら行を足す） ----
function renderDashShiryo() {
  const box = $("dashShiryo");
  box.innerHTML = "";
  const rows = [];
  if (tebikiMeta) {
    rows.push({
      text: `標準施工手引書<span class="dashSub">（図面${tebikiMeta.pages.length}枚・${esc(tebikiMeta.version)}版${tebikiUpdateAvailable() ? "・新しい版あり" : ""}）</span>`,
      go: () => goTebikiList("dash"),
    });
  } else {
    let latest = "";
    try {
      latest = localStorage.getItem(TEBIKI_LATEST_KEY) || "";
    } catch (e) {
      /* ignore */
    }
    // 配っている（と分かっている）のに、この iPhone に無い時だけ。その場で受け取れる
    if (latest && manualMeta && gasOn())
      rows.push({
        text: `標準施工手引書<span class="dashSub">（この iPhone にまだありません。押すと受け取ります・約26MB・Wi-Fiで）</span>`,
        go: async () => {
          if (await receiveTebikiViaGas(false)) renderDash();
        },
      });
  }
  $("dashShiryoHead").hidden = box.hidden = !rows.length;
  rows.forEach((x) => {
    const b = document.createElement("button");
    b.className = "dashRow shiryoRow";
    b.innerHTML = `<span class="dashIcon wood shiryoIcon">${tebikiBookIcon("")}</span><span class="dashRowText">${x.text}</span><span class="chev">${icon(ICONS.chevron, 18)}</span>`;
    b.addEventListener("click", x.go);
    box.appendChild(b);
  });
}

function goDash() {
  renderDash();
  showView("dashView");
}

// 設定・お知らせ・使い方は、タブの外にある画面。戻るで元の画面に帰る
const SUB_VIEWS = ["settingsView", "announceView", "helpView", "searchView", "siteManageView"];
function openSubView(id) {
  if (!SUB_VIEWS.includes(currentView)) viewBeforeSettings = currentView;
  showView(id);
}
function backFromSubView() {
  const back = { dashView: goDash, manualView: goManual, albumView: goAlbum, reportView: goReport }[viewBeforeSettings];
  if (back) back();
  else {
    // 工程マニュアル・報告の工程ページなど：サブ画面で現場やマニュアルが変わっていることがあるので描き直す
    showView(viewBeforeSettings);
    rerenderCurrentView();
  }
}

function openSettings() {
  renderSettings();
  openSubView("settingsView");
}

/* ---------- お知らせ ---------- */

const ANNOUNCE_SEEN_KEY = "genba-photo-announce-seen";

function announceSeenCount() {
  try {
    return Number(localStorage.getItem(ANNOUNCE_SEEN_KEY) || 0);
  } catch (e) {
    return 0;
  }
}
function updateBellDot() {
  document.querySelectorAll(".bellDot").forEach((d) => (d.hidden = ANNOUNCEMENTS.length <= announceSeenCount()));
}
// お知らせは「新しい機能」と「直したこと」のタブに分ける（機能の追加が、細かい修正に埋もれないように）
let announceTab = "feature";
let announceUnseen = 0;
function renderAnnouncements() {
  const isFix = (a) => a.type === "fix";
  const newIn = (fix) => ANNOUNCEMENTS.filter((a, i) => i < announceUnseen && isFix(a) === fix).length;
  const tabs = [
    ["feature", "新しい機能", newIn(false)],
    ["fix", "直したこと", newIn(true)],
  ];
  $("announceTabs").innerHTML = tabs
    .map(([k, l, nNew]) => `<button class="segBtn${announceTab === k ? " active" : ""}" data-ann="${k}" type="button">${l}${nNew ? `<span class="announceNewCount">${nNew}</span>` : ""}</button>`)
    .join("");
  $("announceTabs").querySelectorAll("[data-ann]").forEach((b) =>
    b.addEventListener("click", () => {
      announceTab = b.dataset.ann;
      renderAnnouncements();
    })
  );
  const list = ANNOUNCEMENTS.map((a, i) => ({ a, i })).filter(({ a }) => isFix(a) === (announceTab === "fix"));
  $("announceList").innerHTML = list.length
    ? list
        .map(
          ({ a, i }) =>
            `<div class="announceItem"><div class="announceHead">` +
            `<span class="pill ${isFix(a) ? "pillWood" : "pillGreen"}">${isFix(a) ? "修正" : "機能"}</span>` +
            `<span class="announceDate">${fmtDate(a.date)}</span>${i < announceUnseen ? '<span class="announceNew">NEW</span>' : ""}</div>` +
            `<div>${esc(a.text)}</div></div>`
        )
        .join("")
    : `<div class="mutedText">まだありません。</div>`;
}
function openAnnouncements() {
  announceUnseen = ANNOUNCEMENTS.length - announceSeenCount();
  announceTab = "feature";
  renderAnnouncements();
  try {
    localStorage.setItem(ANNOUNCE_SEEN_KEY, String(ANNOUNCEMENTS.length));
  } catch (e) {
    /* ignore */
  }
  updateBellDot();
  openSubView("announceView");
}

/* ---------- バックアップ ---------- */
// 機種変更・故障に備えた書き出しと戻し。マニュアルはBoxから取り込み直せるので含めない。
// 写真を含めるとメールで送れない大きさになるため、その時は「ファイルに保存」（BoxアプリのフォルダもOK）を案内する

const BACKUP_OPT_KEY = "genba-photo-backup-opts";
const BACKUP_KIND = "genba-nav-backup";

function getBackupOpts() {
  try {
    return Object.assign({ sites: true, checks: true, photos: false }, JSON.parse(getSetting(BACKUP_OPT_KEY) || "{}"));
  } catch (e) {
    return { sites: true, checks: true, photos: false };
  }
}

async function updateBackupNote() {
  const opts = { sites: $("bkSites").checked, checks: $("bkChecks").checked, photos: $("bkPhotos").checked };
  setSetting(BACKUP_OPT_KEY, JSON.stringify(opts));
  const note = $("bkNote");
  if (opts.photos) {
    const photos = await dbGetAll("photos");
    const mb = photos.reduce((n, p) => n + (p.blob ? p.blob.size : 0) + (p.thumb ? p.thumb.size : 0), 0) * 1.37 / 1024 / 1024;
    const big = mb * 1024 * 1024 > MAIL_WARN_BYTES;
    note.className = big ? "mutedText warn" : "mutedText";
    note.textContent = big
      ? `写真${photos.length}枚を含めると約${Math.round(mb)}MBになり、メールでは送れません。` +
        "書き出したら共有画面の「ファイルに保存」で、iPhoneの中かBoxアプリのフォルダに保存してください。"
      : `写真${photos.length}枚を含めて約${Math.max(1, Math.round(mb))}MBです。今はメールでも送れますが、写真が増えて15MBを超えるとメールでは送れなくなり、「ファイルに保存」での保存になります。`;
  } else {
    note.className = "warnText";
    note.textContent = "写真はバックアップに入りません。機種変更や故障に備えるなら「写真」にもチェックを入れてください（写真を含めない場合は小さいファイルなので、メールでBoxへ送れます）。";
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

// バックアップのファイルを作る。onlySite を渡すと、その現場の分だけ（写真の片付けで使う）
async function buildBackupFile(opts, onlySite, photoIds, part) {
  const inSite = (x) => !onlySite || x.siteId === onlySite.id;
  let file;
  var skippedPhotos = 0;
  {
    const head = {
      kind: BACKUP_KIND,
      schema: 1,
      app_version: APP_VERSION,
      created_at: new Date().toISOString(),
      user: getSetting(USER_NAME_KEY),
      include: opts,
    };
    if (onlySite) head.site_only = { id: onlySite.id, name: onlySite.name };
    if (opts.sites) {
      head.sites = (await dbGetAll("sites")).filter((x) => !onlySite || x.id === onlySite.id);
      head.reports = (await dbGetAll("reports")).filter(inSite);
      head.covers = [];
      for (const st of head.sites) {
        const c = await getCover(st.id);
        if (c) head.covers.push({ siteId: st.id, blob: await blobToDataUrl(c.blob), thumb: await blobToDataUrl(c.thumb), updatedAt: c.updatedAt });
      }
      head.settings = { userName: getSetting(USER_NAME_KEY), boxEmail: getSetting(BOX_EMAIL_KEY), manualSite: getSetting(CURRENT_SITE_KEY) };
    }
    if (opts.checks) head.checks = (await dbGetAll("checks")).filter(inSite);
    // 写真は1枚ずつ文字にして並べる（全体を1つの巨大な文字列にするとiPhoneのメモリが足りなくなるため）
    const parts = [JSON.stringify(head).slice(0, -1), ',"photos":['];
    if (opts.photos) {
      const photos = (await dbGetAll("photos")).filter((p) => inSite(p) && !p.imageRemoved && (!photoIds || photoIds.has(p.id)));
      let written = 0;
      for (let i = 0; i < photos.length; i++) {
        if (i % 10 === 0) setProcessing(true, `写真を書き出し中... ${i} / ${photos.length}`);
        const p = photos[i];
        if (!(await canReadBlob(p.blob))) {
          skippedPhotos++; // 読めない写真は飛ばす（1枚のせいでバックアップ全体が失敗しないように）
          continue;
        }
        const rec = Object.assign({}, p, { blob: await blobToDataUrl(p.blob), thumb: (await canReadBlob(p.thumb)) ? await blobToDataUrl(p.thumb) : null });
        parts.push((written ? "," : "") + JSON.stringify(rec));
        written++;
      }
    }
    parts.push("]}");
    const name = safeFileName(
      onlySite
        ? `現場ナビ_写真の片付け_${onlySite.name}_${todayKey()}${part ? "_" + part : ""}_${getSetting(USER_NAME_KEY) || "未登録"}.json`
        : `現場ナビ_バックアップ_${todayKey()}${opts.photos ? "_写真あり" : ""}_${getSetting(USER_NAME_KEY) || "未登録"}.json`
    );
    file = new File(parts, name, { type: "application/json" });
  }
  return { file, skippedPhotos };
}

async function exportBackup() {
  const opts = { sites: $("bkSites").checked, checks: $("bkChecks").checked, photos: $("bkPhotos").checked };
  if (!opts.sites && !opts.checks && !opts.photos) {
    toast("書き出すものを1つ以上選んでください");
    return;
  }
  setProcessing(true, "バックアップを作成中...");
  let file;
  let skippedPhotos = 0;
  try {
    ({ file, skippedPhotos } = await buildBackupFile(opts));
  } catch (e) {
    console.error(e);
    alert("バックアップを作成できませんでした。写真を含めない形で試してください。");
    return;
  } finally {
    setProcessing(false);
  }
  if (skippedPhotos) alert(`読み込めない写真が${skippedPhotos}枚あったため、その写真はバックアップに入れませんでした（設定の「写真の点検」で確認できます）。`);
  const sizeMb = (file.size / 1024 / 1024).toFixed(1);
  openSheet("バックアップを書き出す", (body, close) => {
    const info = document.createElement("div");
    info.className = "summaryBox";
    info.innerHTML = `ファイル：${esc(file.name)}<br>大きさ：約${sizeMb}MB`;
    body.appendChild(info);
    const mailable = file.size <= MAIL_WARN_BYTES;
    const how = document.createElement("div");
    how.className = mailable ? "mutedText" : "warnText";
    how.textContent = mailable
      ? "共有画面でメールを選び、宛先にBoxのアドレスを貼り付けて送ってください（宛先をコピーします）。「ファイルに保存」も選べます。"
      : "メールでは送れない大きさです。共有画面で「ファイルに保存」を選び、iPhoneの中かBoxアプリのフォルダに保存してください。";
    body.appendChild(how);
    body.appendChild(
      sheetButton("共有画面を開く", "btnPrimary btnLarge", async () => {
        const email = getBoxEmail();
        if (mailable && email && navigator.clipboard) navigator.clipboard.writeText(email).catch(() => {});
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: file.name });
            close();
            toast("バックアップを書き出しました");
          } catch (e) {
            /* キャンセル */
          }
        } else {
          const a2 = document.createElement("a");
          a2.href = URL.createObjectURL(file);
          a2.download = file.name;
          a2.click();
          setTimeout(() => URL.revokeObjectURL(a2.href), 2000);
          close();
        }
      })
    );
    body.appendChild(sheetButton("キャンセル", "btnSecondary", close));
  });
}

// 戻すときは「足す」。同じIDのものがあればそのまま残し、チェックは新しい方を残してまとめる
async function onRestorePicked() {
  const input = $("restoreInput");
  const files = [...input.files];
  input.value = "";
  if (!files.length) return;
  // 写真の片付けで分けて保存したファイルは、まとめて選んで順に戻せる
  if (files.length > 1 && !confirm(`${files.length}個のバックアップを順に戻します。よろしいですか？`)) return;
  for (const f of files) await restoreFromFile(f, files.length > 1);
}

async function restoreFromFile(file, quiet) {
  setProcessing(true, "バックアップを読み込み中...");
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!data || data.kind !== BACKUP_KIND) throw new Error("not a backup");
  } catch (e) {
    setProcessing(false);
    alert("バックアップのファイルを読み込めませんでした。「現場ナビ_バックアップ_○○.json」を選んでください。");
    return;
  }
  setProcessing(false);
  const n = (k) => (Array.isArray(data[k]) ? data[k].length : 0);
  const msg =
    `${fmtDateTime(data.created_at)}（${data.user || "名前なし"}）のバックアップです。\n` +
    `現場${n("sites")}件・報告${n("reports")}件・チェック${n("checks")}項目・写真${n("photos")}枚\n\n` +
    "今のデータに足して戻します（すでにあるものは消えません）。よろしいですか？";
  if (!quiet && !confirm(msg)) return;
  setProcessing(true, "戻しています...");
  try {
    const add = async (store, rows, keyName) => {
      if (!rows || !rows.length) return 0;
      const exist = new Set((await dbGetAll(store)).map((r) => r[keyName]));
      const fresh = rows.filter((r) => !exist.has(r[keyName]));
      for (let i = 0; i < fresh.length; i += 20) await dbPutMany(store, fresh.slice(i, i + 20));
      return fresh.length;
    };
    const added = {};
    added.sites = await add("sites", data.sites, "id");
    for (const c of data.covers || []) {
      if (await getCover(c.siteId)) continue; // 今の端末の画像を優先
      await dbPut("meta", { key: "cover:" + c.siteId, blob: await (await fetch(c.blob)).blob(), thumb: await (await fetch(c.thumb)).blob(), updatedAt: c.updatedAt });
    }
    added.reports = await add("reports", data.reports, "id");
    if (data.checks && data.checks.length) {
      // バックアップが古いマニュアルの時の鍵（区分|チェック文）を、今の鍵にそろえてから合わせる
      buildKeyUpgradeMap();
      data.checks.forEach(upgradeRecKeys);
      const current = Object.fromEntries((await dbGetAll("checks")).map((r) => [r.key, r]));
      const merged = data.checks.map((r) => {
        const cur = current[r.key];
        if (!cur) return r;
        const marks = Object.assign({}, cur.marks);
        // この端末で「該当なし」にして外したチェック（外した時より前のチェック）は、バックアップから戻さない
        const removedByNa = (k, m) => (cur.naAt && m.at < cur.naAt) || (cur.naChecks && cur.naChecks[k] && (cur.naChecks[k].at || "") > m.at);
        Object.entries(r.marks || {}).forEach(([k, m]) => {
          if (!marks[k] && removedByNa(k, m)) return;
          if (!marks[k] || marks[k].at < m.at) marks[k] = m;
        });
        const byId = new Map((cur.notes || []).map((n) => [n.id, n]));
        (r.notes || []).forEach((n) => {
          const c = byId.get(n.id);
          const newer = !c || (n.updatedAt || n.at) > (c.updatedAt || c.at) ? n : c;
          const replies = [...(c && c.replies) || [], ...(n.replies || [])].filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i);
          byId.set(n.id, replies.length ? Object.assign({}, newer, { replies }) : newer);
        });
        const notes = [...byId.values()];
        const naFromBackup = r.na && (!cur.naAt || (r.naAt && r.naAt > cur.naAt));
        const naChecks = Object.assign({}, cur.naChecks || {});
        Object.entries(r.naChecks || {}).forEach(([k, v]) => {
          if (!naChecks[k] || (v.at || "") > (naChecks[k].at || "")) naChecks[k] = v;
        });
        // 撮影不要：同じチェックなら新しく変えた方を使う
        const noPhoto = Object.assign({}, cur.noPhoto || {});
        Object.entries(r.noPhoto || {}).forEach(([k, v]) => {
          if (!noPhoto[k] || (v.at || "") > (noPhoto[k].at || "")) noPhoto[k] = v;
        });
        return Object.assign({}, cur, { marks, notes, noPhoto, naChecks }, naFromBackup ? { na: r.na, naAt: r.naAt, naBy: r.naBy } : {});
      });
      await dbPutMany("checks", merged);
      added.checks = merged.length;
    }
    if (data.photos && data.photos.length) {
      const current = await dbGetAll("photos");
      const removed = new Set(current.filter((p) => p.imageRemoved).map((p) => p.id)); // 片付け済み（画像だけ戻す）
      const exist = new Set(current.filter((p) => !p.imageRemoved).map((p) => p.id));
      const siteIds = new Set((await dbGetAll("sites")).map((x) => x.id));
      const reportIds = new Set((await dbGetAll("reports")).map((x) => x.id));
      // 現場が無い写真は見えなくなるので入れない（写真だけのバックアップを別の端末に戻した時など）
      const fresh = data.photos.filter((p) => !exist.has(p.id) && siteIds.has(p.siteId) && p.blob);
      added.skipped = data.photos.filter((p) => !exist.has(p.id) && !removed.has(p.id) && !siteIds.has(p.siteId)).length;
      fresh.forEach((p) => {
        if (p.reportId && !reportIds.has(p.reportId)) p.reportId = null;
      });
      const curById = new Map(current.map((p) => [p.id, p]));
      for (let i = 0; i < fresh.length; i++) {
        if (i % 10 === 0) setProcessing(true, `写真を戻しています... ${i} / ${fresh.length}`);
        const p = fresh[i];
        p.blob = await (await fetch(p.blob)).blob();
        p.thumb = p.thumb ? await (await fetch(p.thumb)).blob() : p.blob;
        if (removed.has(p.id)) {
          // 片付けた後に付いた印（報告済み・送る写真など）を消さないよう、今の情報に画像だけ足す
          const { imageRemoved, removedAt, backupName, ...meta } = curById.get(p.id);
          await dbPut("photos", { ...meta, blob: p.blob, thumb: p.thumb });
        } else await dbPut("photos", p);
      }
      added.photos = fresh.length;
    }
    if (data.settings) {
      if (!getSetting(USER_NAME_KEY) && data.settings.userName) setSetting(USER_NAME_KEY, data.settings.userName);
      if (!getSetting(BOX_EMAIL_KEY) && data.settings.boxEmail) setSetting(BOX_EMAIL_KEY, data.settings.boxEmail);
    }
    await migrateCheckKeys(true);
    await refreshSites();
    await loadSiteChecks();
    toast(
      `戻しました（現場${added.sites || 0}・チェック${added.checks || 0}・写真${added.photos || 0}）` +
        (added.skipped ? `。現場の登録がない写真${added.skipped}枚は戻しませんでした（登録情報も含めたバックアップから戻してください）` : "")
    );
    renderSettings();
  } catch (e) {
    console.error(e);
    alert("途中で失敗しました。もう一度試してください（すでに戻した分は残っています）。");
  } finally {
    setProcessing(false);
  }
}

/* ---------- 使い方の案内（チュートリアル） ---------- */
// 照らした場所を吹き出しで説明する。ページの操作は止めないので、照らした所をそのままタップして進める。
// 名前はチェックの記録に「誰が」を残すため（後で品質管理・育成の指標にも使う想定）

const TOUR_DONE_KEY = "genba-photo-tour-done";
const TOUR_ALWAYS_KEY = "genba-photo-tour-always";

let tourIdx = -1;

const TOUR_STEPS = [
  {
    view: "dashView",
    target: () => document.querySelector("#dashView .settingsBtn"),
    text: "ようこそ！まずはお名前を登録しましょう。右上の歯車をタップしてください。",
    waitView: "settingsView",
  },
  {
    view: "settingsView",
    target: () => $("userNameRow"),
    text: "ここに苗字（必須）と名前を入力してください。チェックや報告には苗字が記録され、上司とのやりとりも苗字で見分けます。",
    next: true,
    onNext: () => {
      const v = $("userNameInput").value.trim();
      if (v) setSetting(USER_NAME_KEY, v);
      const g = $("userGivenInput").value.trim();
      if (g) setSetting(USER_GIVEN_KEY, g);
      if (!v) {
        toast("苗字を入れてください");
        return false;
      }
    },
  },
  {
    view: "settingsView",
    target: () => $("boxEmailInput"),
    text: () =>
      getBoxEmail()
        ? "報告の送り先（Box のアドレス）は最初から入っています。触らなくて大丈夫です（合言葉を入れていれば、報告はアプリから直接 Box に届きます）。"
        : "報告の送り先になる、Boxのアップロード用メールアドレスをここに入れます。分からなければ「次へ」で、あとから入れても大丈夫です。",
    next: true,
    scroll: true,
    onNext: () => {
      const v = $("boxEmailInput").value.trim();
      if (v && !BOX_UPLOAD_EMAIL) setSetting(BOX_EMAIL_KEY, v);
    },
  },
  {
    view: "settingsView",
    target: () => $("gasTokenInput"),
    text: () =>
      gasOn()
        ? "合言葉は入っています。上司とのやりとり、チェックの同期、マニュアルの受け取り、報告を Box へ直接送ることが、これで動きます。"
        : "木村から受け取った「合言葉」をここに入れて、下の「つながるか確かめる」を押します。上司とのやりとりがすぐ届き、チェックの記録の同期・マニュアルの受け取り・報告を Box へ直接送ることもできるようになります。まだ受け取っていなければ「次へ」。",
    next: true,
    scroll: true,
    onNext: () => {
      const v = $("gasTokenInput").value.trim();
      if (v) setSetting(GAS_TOKEN_KEY, v);
    },
  },
  {
    view: "settingsView",
    target: () => $("manualCard"),
    text: () =>
      manualMeta
        ? "マニュアルは取り込み済みです。新しい版が出たら、ここの「合言葉で新しい版を受け取る」で入れ替えます。"
        : gasOn()
          ? "次にマニュアルです。「合言葉で受け取る」を押すと取り込めます（初回だけ・Wi-Fi で1〜2分）。あとで取り込む場合は「次へ」。"
          : "次にマニュアルです。合言葉を入れると「合言葉で受け取る」で取り込めます。Boxの「マニュアル_○○.json」を「ファイルから取り込む」で選ぶこともできます。あとで取り込む場合は「次へ」。",
    next: true,
    scroll: true,
  },
  {
    view: "*",
    target: () => document.querySelector('.tabBtn[data-tab="home"]'),
    text: "次に、担当現場を登録します。下の「ホーム」をタップしてください。",
    waitView: "dashView",
  },
  {
    view: "dashView",
    target: () => $("dashSiteCard"),
    text: () =>
      currentSiteId
        ? "ここに担当現場が並びます。いちばん上が「今の現場」で、写真やチェックはこの現場に記録されます。ほかの現場をタップすると切り替わります。"
        : "ここに担当現場が並びます。ここをタップして、現場名・工事番号（なるべく）・担当者を登録してください。",
    next: true,
    onNext: () => {
      if (currentSiteId) return true;
      toast("先にここをタップして、現場名を登録してください");
      return false;
    },
  },
  {
    view: "dashView",
    target: () => document.querySelector('.tabBtn[data-tab="manual"]'),
    text: "品質写真の撮り方です。下の「工程」から項目を開くと「チェックポイント」が出ます。「写真要」のチェックの横にあるカメラで撮ると、写真とチェックが一緒に残ります。週の報告で送る報告写真は、「報告」タブの①で、工程を選んで「撮る」「取り込む」から入れます（お客様メールにも使う写真と、上司だけに見せる写真を分けられます）。",
    next: true,
  },
  {
    view: "dashView",
    target: () => document.querySelector('.tabBtn[data-tab="report"]'),
    text: "最後に、週の報告です。月〜土の工事を、金曜〜翌週の月曜（遅くとも火曜）に「報告」タブから送ります。「写真を入れる」では、一番上の「撮る」「取り込む」で入れます（工程を選ばなくても押せて、選んでいなければ「未振り分け」に入ります）。あとで、工程のボタンを選んで写真を押すと振り分けられます。先週分がまだ残っている時は、③で送る週を選べます。そのあと「N 枚を送る」を押し、確認の画面で「送信する」を押してください（合言葉を入れていれば、そのまま Box に届きます）。",
    next: true,
    nextLabel: "完了",
  },
];

function tourShouldStart() {
  return getSetting(TOUR_ALWAYS_KEY) === "1" || getSetting(TOUR_DONE_KEY) !== "1";
}

function startTour() {
  tourIdx = 0;
  if (currentView !== "dashView") goDash();
  else renderTourStep();
}

function endTour() {
  tourIdx = -1;
  $("tour").hidden = true;
  setSetting(TOUR_DONE_KEY, "1");
}

function tourOnView(id) {
  if (tourIdx < 0) return;
  const step = TOUR_STEPS[tourIdx];
  if (step.waitView && id === step.waitView) {
    tourIdx++;
  }
  setTimeout(renderTourStep, 60);
}

function renderTourStep() {
  if (tourIdx < 0) return;
  if (tourIdx >= TOUR_STEPS.length) {
    endTour();
    toast("準備完了です。使い方はホーム右上の「？」からいつでも見られます");
    return;
  }
  const step = TOUR_STEPS[tourIdx];
  const tour = $("tour");
  const onRightView = step.view === "*" || step.view === currentView;
  const target = onRightView ? step.target() : null;
  if (!target || target.offsetParent === null) {
    tour.hidden = true; // 別の画面に移ったときは隠しておき、戻ったら再表示する
    return;
  }
  if (step.scroll) target.scrollIntoView({ block: "center" });
  tour.hidden = false;
  $("tourStep").textContent = `使い方の案内 ${tourIdx + 1} / ${TOUR_STEPS.length}`;
  $("tourText").textContent = typeof step.text === "function" ? step.text() : step.text;
  $("tourNext").hidden = !step.next;
  $("tourNext").textContent = step.nextLabel || "次へ";
  requestAnimationFrame(placeTourSpot);
}

function placeTourSpot() {
  if (tourIdx < 0 || $("tour").hidden) return;
  const step = TOUR_STEPS[tourIdx];
  const target = step && step.target();
  if (!target) return;
  const r = target.getBoundingClientRect();
  const pad = 6;
  const spot = $("tourSpot");
  spot.style.left = `${r.left - pad}px`;
  spot.style.top = `${r.top - pad}px`;
  spot.style.width = `${r.width + pad * 2}px`;
  spot.style.height = `${r.height + pad * 2}px`;
  const bubble = $("tourBubble");
  const bh = bubble.offsetHeight;
  const below = r.bottom + 16;
  bubble.style.top = below + bh < window.innerHeight - 80 ? `${below}px` : `${Math.max(16, r.top - bh - 16)}px`;
}

window.addEventListener("scroll", () => requestAnimationFrame(placeTourSpot), { passive: true });
window.addEventListener("resize", () => requestAnimationFrame(placeTourSpot));

/* ---------- 起動 ---------- */

function goManual() {
  renderManual();
  showView("manualView");
}

/* ---------- 写真要の一覧（マニュアルで写真が必要なチェックを、工程順に） ----------
   「マニュアルのどこの写真が無かったか」をすぐ確かめる画面。この現場では撮らなくてよいものは「不要」にでき、
   不要にしたものは品質写真の数（写真タブ・ホーム・工程の進み具合・報告の進み具合）から外れる */
let requiredFilter = "todo";
let requiredFrom = "albumView";
const REQ_FILTERS = [
  ["todo", "まだ"],
  ["missing", "撮り忘れ"],
  ["done", "撮影済み"],
  ["skip", "不要"],
  ["all", "すべて"],
];

function openRequired(filter) {
  requiredFrom = ["dashView", "manualView"].includes(currentView) ? currentView : "albumView";
  if (filter) requiredFilter = filter;
  showView("requiredView");
  window.scrollTo(0, 0);
  renderRequired();
}

async function toggleNoPhoto(it, key) {
  const rec = checkRecOf(it.id);
  rec.noPhoto = rec.noPhoto || {};
  const on = photoSkipped(rec, key);
  rec.noPhoto[key] = { at: new Date().toISOString(), by: getSetting(USER_NAME_KEY), ...(on ? { off: true } : {}) };
  await saveCheckRec(rec);
}

async function renderRequired(keepScroll) {
  const y = window.scrollY;
  const site = await refreshSites();
  await loadSiteChecks();
  releaseUrls("required");
  const sum = $("requiredSummary");
  const chips = $("requiredChips");
  const list = $("requiredList");
  list.innerHTML = "";
  if (!site || !manualMeta) {
    sum.innerHTML = "";
    chips.innerHTML = "";
    list.innerHTML = `<div class="emptyState"><div class="emptyText">${site ? "設定からマニュアルを取り込むと、写真要の一覧が出ます。" : "上の「今の現場」から現場を登録すると、写真要の一覧が出ます。"}</div></div>`;
    return;
  }
  const start = site.startGroup || 0;
  const rows = [];
  GROUPS.forEach((g, gi) =>
    g.cats.forEach((cat) =>
      allManualItems()
        .filter((it) => it.cat === cat)
        .forEach((it) =>
          ((it.text && it.text.checks) || []).forEach((c) => {
            if (c.photo !== "要") return;
            const key = checkKey("checks", c);
            const rec = siteCheckRecs[it.id];
            const ph = siteRecordPhotos[`${it.id}|${key}`];
            const by = ph ? [] : othersWithPhoto(site, it.id, key); // 同じ現場の人が撮っている（写真はその人の端末）
            const started = checksStarted(rec);
            const status = gi < start ? "pre" : (rec && rec.na) || isNaCheck(rec, key) ? "na" : ph || by.length ? "done" : photoSkipped(rec, key) ? "skip" : "todo";
            rows.push({ g, it, c, key, ph, by, status, started });
          })
        )
    )
  );
  const live = rows.filter((r) => r.status === "done" || r.status === "todo");
  const done = live.filter((r) => r.status === "done").length;
  const pct = live.length ? Math.round((done / live.length) * 100) : 0;
  const nSkip = rows.filter((r) => r.status === "skip").length;
  const nOut = rows.filter((r) => r.status === "na" || r.status === "pre").length;
  const nMissing = rows.filter((r) => r.status === "todo" && r.started).length;
  // 1枚以上撮っていて、撮るものが残っていない（残りは不要）＝撮影済み
  const photoDone = (rs) => rs.some((r) => r.status === "done") && !rs.some((r) => r.status === "todo");
  const allDone = live.length > 0 && done === live.length;
  sum.innerHTML =
    `<div class="reqSum${allDone ? " complete" : ""}"><div class="reqSumMain"><span class="kindLabel record">品質写真</span><b>${done}</b>/${live.length}` +
    (allDone ? `<span class="statPct done">${icon(ICONS.check, 14, 3)}すべて撮影済み</span>` : `<span class="statPct">${pct}%</span>`) +
    `</div>` +
    `<span class="statBar"><span style="width:${pct}%"></span></span>` +
    `<div class="reqSumSub">撮り忘れ ${nMissing}件・不要にした ${nSkip}件${nOut ? `・該当なし／導入前 ${nOut}件` : ""}</div></div>`;
  chips.innerHTML = "";
  const count = (f) =>
    f === "all" ? rows.length : f === "missing" ? nMissing : rows.filter((r) => r.status === f).length;
  REQ_FILTERS.forEach(([f, label]) => {
    const b = document.createElement("button");
    b.className = "reqChip" + (requiredFilter === f ? " on" : "");
    b.innerHTML = `${label}<span>${count(f)}</span>`;
    b.addEventListener("click", () => {
      requiredFilter = f;
      renderRequired();
    });
    chips.appendChild(b);
  });
  const shown = rows.filter((r) =>
    requiredFilter === "all" ? true : requiredFilter === "missing" ? r.status === "todo" && r.started : r.status === requiredFilter
  );
  if (!shown.length) {
    list.innerHTML = `<div class="emptyState"><div class="emptyText">${requiredFilter === "missing" ? "撮り忘れはありません。" : "該当する写真はありません。"}</div></div>`;
    return;
  }
  // 6工程 → 項目 の順に並べる
  let lastG = null;
  let lastIt = null;
  let box = null;
  shown.forEach((r) => {
    if (r.g !== lastG) {
      const h = document.createElement("div");
      h.className = "reqGroup";
      const gDone = photoDone(rows.filter((x) => x.g === r.g));
      h.innerHTML =
        `${groupArt(r.g, 28)}<span>${esc(r.g.name)}</span><small>${esc(r.g.sub)}</small>` +
        (gDone ? `<span class="reqDone">${icon(ICONS.check, 12, 3.4)}撮影済み</span>` : "");
      list.appendChild(h);
      lastG = r.g;
      lastIt = null;
    }
    if (r.it !== lastIt) {
      box = document.createElement("div");
      box.className = "reqItem";
      const head = document.createElement("button");
      head.className = "reqItemHead";
      const iDone = photoDone(rows.filter((x) => x.it === r.it));
      head.innerHTML =
        `${r.it.no ? `<span class="itemChipNo">${esc(r.it.no)}</span>` : ""}<span>${esc(r.it.name)}</span>` +
        (iDone ? `<span class="reqDone">${icon(ICONS.check, 12, 3.4)}撮影済み</span>` : "") +
        icon(ICONS.chevron, 16);
      const it = r.it;
      head.addEventListener("click", () => {
        currentMTab = "check";
        openGroup(groupOfProcess(it.cat).id, it.id);
      });
      box.appendChild(head);
      list.appendChild(box);
      lastIt = r.it;
    }
    const row = document.createElement("div");
    row.className = "reqRow " + r.status;
    const camHtml =
      r.status === "done" && r.ph
        ? `<img src="${blobUrl("required", r.ph.thumb)}" alt="">`
        : r.status === "done"
        ? icon(ICONS.camera, 22)
        : r.status === "todo"
        ? icon(ICONS.camera, 22)
        : "";
    const label = { pre: "導入前", na: "該当なし", skip: "不要", todo: r.started ? "撮り忘れ" : "", done: r.ph ? "" : `${r.by.slice(0, 2).join("・")}さんが撮影済み` }[r.status];
    row.innerHTML =
      `<button class="reqCam ${r.status}" ${r.status === "done" || r.status === "todo" ? "" : "disabled"} aria-label="品質写真">${camHtml}</button>` +
      `<span class="reqText">${esc(r.c.text)}${label ? `<span class="reqLabel ${r.status}${r.status === "todo" ? " miss" : ""}">${label}</span>` : ""}</span>` +
      (r.status === "todo" || r.status === "skip"
        ? `<button class="reqSkip${r.status === "skip" ? " on" : ""}">${r.status === "skip" ? "不要を解除" : "撮影不要"}</button>`
        : "");
    // カメラ・写真のボタンはタップの中でそのまま開く（iPhone）
    const cam = row.querySelector(".reqCam");
    if (r.status === "done" || r.status === "todo") cam.addEventListener("click", () => onCheckCamera(r.it, r.key));
    const sk = row.querySelector(".reqSkip");
    if (sk)
      sk.addEventListener("click", async () => {
        await toggleNoPhoto(r.it, r.key);
        toast(r.status === "skip" ? "撮影不要を解除しました" : "この現場では撮影不要にしました（数から外れます）");
        renderRequired(true);
      });
    box.appendChild(row);
  });
  if (keepScroll) window.scrollTo(0, y);
}

/* ---------- 写真が読み込めない時 ----------
   iPhone では、保存した写真のデータが読めなくなることがまれにある（「？」の画像になる）。
   そのままだと何が起きたか分からないので、代わりに「読み込めません」と出し、設定の「写真の点検」で数を確かめられるようにする */
document.addEventListener(
  "error",
  (e) => {
    const t = e.target;
    if (!(t instanceof HTMLImageElement) || !t.src.startsWith("blob:") || t.dataset.broken) return;
    t.dataset.broken = "1";
    t.classList.add("imgBroken");
    const ph = document.createElement("span");
    ph.className = "imgBrokenNote";
    ph.textContent = "読み込めません";
    t.after(ph);
    console.warn("写真を読み込めませんでした", t.src);
  },
  true
);

async function canReadBlob(b) {
  if (!(b instanceof Blob) || !b.size) return false;
  try {
    await b.slice(0, 16).arrayBuffer();
    return true;
  } catch (e) {
    return false;
  }
}

async function checkPhotos() {
  setProcessing(true, "写真を点検しています...");
  const bad = [];
  let total = 0;
  try {
    const all = await dbGetAll("photos");
    total = all.length;
    for (const p of all) {
      if (p.imageRemoved) continue;
      const ok = (await canReadBlob(p.blob)) && (await canReadBlob(p.thumb));
      if (!ok) bad.push(p);
    }
  } finally {
    setProcessing(false);
  }
  if (!bad.length) {
    alert(`写真 ${total}枚を点検しました。読み込めない写真はありません。`);
    return;
  }
  const sites = Object.fromEntries((await getSites()).map((x) => [x.id, x.name]));
  const lines = bad.slice(0, 8).map((p) => `・${sites[p.siteId] || "?"} ${processOf(p.processId).short} ${fmtDateTime(p.takenAt)}`);
  const msg =
    `写真 ${total}枚のうち、${bad.length}枚が読み込めませんでした。\n${lines.join("\n")}${bad.length > 8 ? "\nほか" + (bad.length - 8) + "枚" : ""}\n\n` +
    "読み込めない写真は元に戻せません。一覧から消しますか？（品質写真なら、チェックの横のカメラで撮り直せます）";
  if (!confirm(msg)) return;
  await dbDeleteMany("photos", bad.map((p) => p.id));
  await loadSiteChecks();
  toast(`読み込めない写真 ${bad.length}枚を消しました`);
}

/* ---------- 表示の色（端末と同じ／ライト／ダーク） ---------- */
const THEME_KEY = "genba-photo-theme";
function applyTheme(t) {
  const root = document.documentElement;
  if (t === "light" || t === "dark") root.setAttribute("data-theme", t);
  else root.removeAttribute("data-theme");
  const dark = t === "dark" || (t !== "light" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#1c2320" : "#f7f5ef");
  document.querySelectorAll("[data-theme-set]").forEach((b) => b.classList.toggle("on", b.dataset.themeSet === (t || "auto")));
}

function init() {
  applyTheme(getSetting(THEME_KEY) || "auto");
  document.querySelectorAll("[data-theme-set]").forEach((b) =>
    b.addEventListener("click", () => {
      setSetting(THEME_KEY, b.dataset.themeSet === "auto" ? "" : b.dataset.themeSet);
      applyTheme(b.dataset.themeSet);
    })
  );
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => applyTheme(getSetting(THEME_KEY) || "auto"));
  $("shotCloseBtn").innerHTML = icon(ICONS.x, 24);
  $("reportPastBackBtn").innerHTML = icon(ICONS.back, 26);
  $("requiredBackBtn").innerHTML = icon(ICONS.back, 26);
  $("requiredBackBtn").addEventListener("click", () => (requiredFrom === "dashView" ? goDash() : requiredFrom === "manualView" ? goManual() : goAlbum()));
  $("groupBackBtn").innerHTML = icon(ICONS.back, 26);
  $("settingsBackBtn").innerHTML = icon(ICONS.back, 26);
  document.querySelectorAll(".settingsBtn").forEach((b) => {
    b.innerHTML = icon(ICONS.settings, 24);
    b.addEventListener("click", openSettings);
  });
  document.querySelectorAll("[data-icon]").forEach((el) => {
    const size = el.classList.contains("tabIcon") ? 24 : el.classList.contains("reportCardIcon") ? 40 : el.classList.contains("bannerIcon") || el.classList.contains("albumCardIcon") ? 28 : el.closest(".toolBtn") ? 22 : 20;
    el.innerHTML = icon(ICONS[el.dataset.icon], size);
  });

  document.querySelectorAll(".curSiteBar").forEach((b) => b.addEventListener("click", openSiteSwitcher));
  $("manageAddBtn").addEventListener("click", addSite);
  $("albumSort").addEventListener("change", (e) => {
    albumState.sort = e.target.value;
    renderAlbum();
  });
  $("albumColsBtn").addEventListener("click", () => {
    albumState.cols = albumState.cols === 2 ? 3 : 2;
    setSetting(ALBUM_COLS_KEY, String(albumState.cols));
    renderAlbum();
  });
  $("albumRetagBtn").addEventListener("click", albumRetag);
  $("albumSaveBtn").addEventListener("click", () => sharePhotos(currentSite(), albumPhotos.filter((p) => albumSel.has(p.id))));
  $("albumDeleteBtn").addEventListener("click", albumDelete);
  $("reportPastBackBtn").addEventListener("click", goReport);
  $("pastShareBtn").addEventListener("click", () => sharePhotos(currentSite(), pastPhotos));
  $("pastCustShareBtn").addEventListener("click", () => shareCustomerPhotos(currentSite(), pastPhotos));
  $("recordLibraryInput").addEventListener("change", onRecordLibraryPicked);
  $("cameraInput").addEventListener("change", onCameraPicked);
  $("libraryInput").addEventListener("change", onLibraryPicked);
  $("shotAgainBtn").addEventListener("click", () => startCamera(shootProcessId));
  $("shotOtherBtn").addEventListener("click", pickOtherProcess);
  $("shotDoneBtn").addEventListener("click", leaveShot);
  $("shotCloseBtn").addEventListener("click", leaveShot);
  $("shotUndoBtn").addEventListener("click", undoLastShot);
  $("groupBackBtn").addEventListener("click", goManual);
  $("groupShootBtn").addEventListener("click", shootFromGroup);
  $("settingsBackBtn").addEventListener("click", backFromSubView);
  document.querySelectorAll(".subBackBtn").forEach((b) => {
    b.innerHTML = icon(ICONS.back, 26);
    b.addEventListener("click", backFromSubView);
  });
  document.querySelectorAll(".bellBtn").forEach((b) => {
    b.insertAdjacentHTML("afterbegin", icon(ICONS.bell, 24));
    b.addEventListener("click", openAnnouncements);
  });
  document.querySelectorAll(".helpBtn").forEach((b) => {
    b.innerHTML = icon(ICONS.help, 24);
    b.addEventListener("click", () => openSubView("helpView"));
  });
  updateBellDot();
  $("dashSitesMore").addEventListener("click", openSiteManage);
  $("groupShootBtn").innerHTML = `${icon(ICONS.camera, 18)}<span class="hsb"><b>報告写真</b><small>週の報告用</small></span>`;
  document.querySelectorAll(".openSearchBtn").forEach((b) => b.addEventListener("click", openSearch));
  $("searchInput").addEventListener("input", renderSearch);
  $("searchInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("searchInput").blur();
  });
  document.querySelectorAll(".itemTab").forEach((t) => t.addEventListener("click", () => switchMTab(t.dataset.mtab)));
  $("manualInput").addEventListener("change", onManualPicked);
  $("importManualBtn").addEventListener("click", () => $("manualInput").click());
  $("receiveManualBtn").addEventListener("click", receiveManualViaGas);
  initTebikiViewer();
  $("deleteManualBtn").addEventListener("click", deleteManual);
  $("userNameInput").addEventListener("change", (e) => setSetting(USER_NAME_KEY, e.target.value.trim()));
  $("userGivenInput").addEventListener("change", (e) => setSetting(USER_GIVEN_KEY, e.target.value.trim()));
  // 前の版で「苗字 名前」と1つの欄に入れていた人は、苗字と名前に分ける（空白で区切っていた時だけ）
  {
    const old = String(getSetting(USER_NAME_KEY) || "").trim();
    const m = old.match(/^(\S+)[\s　]+(\S+)$/);
    if (m && !getSetting(USER_GIVEN_KEY)) {
      setSetting(USER_NAME_KEY, m[1]);
      setSetting(USER_GIVEN_KEY, m[2]);
    }
  }
  $("boxEmailInput").addEventListener("change", (e) => setSetting(BOX_EMAIL_KEY, e.target.value.trim()));
  $("copyBoxEmailBtn").addEventListener("click", copyBoxEmail);
  ["bkSites", "bkChecks", "bkPhotos"].forEach((id) => $(id).addEventListener("change", updateBackupNote));
  $("backupBtn").addEventListener("click", exportBackup);
  $("restoreBtn").addEventListener("click", () => $("restoreInput").click());
  $("restoreInput").addEventListener("change", onRestorePicked);
  $("replyInput").addEventListener("change", onRepliesPicked);
  $("checkPhotosBtn").addEventListener("click", checkPhotos);
  $("settingsReplyBtn").addEventListener("click", () => $("replyInput").click());
  initGas();
  $("tourAlwaysChk").addEventListener("change", (e) => setSetting(TOUR_ALWAYS_KEY, e.target.checked ? "1" : "0"));
  $("custOfferChk").addEventListener("change", (e) => setSetting(CUST_OFFER_KEY, e.target.checked ? "1" : "0"));
  $("tourAgainBtn").addEventListener("click", startTour);
  $("helpTourBtn").addEventListener("click", startTour);
  $("helpFeedbackBtn").addEventListener("click", openFeedback);
  $("settingsFeedbackBtn").addEventListener("click", openFeedback);
  $("tourSkip").addEventListener("click", endTour);
  $("tourNext").addEventListener("click", () => {
    const step = TOUR_STEPS[tourIdx];
    if (step && step.onNext && step.onNext() === false) return;
    tourIdx++;
    renderTourStep();
  });
  $("deleteReportPhotosBtn").addEventListener("click", deleteReportPhotos);
  $("undoReportBtn").addEventListener("click", async () => {
    const r = await dbGet("reports", reportPastId);
    if (r) undoReport(r);
  });
  document.querySelector(".sheetBackdrop").addEventListener("click", () => {
    const f = sheetDismiss;
    sheetDismiss = null;
    $("sheet").hidden = true;
    if (f) f();
  });

  document.querySelectorAll(".tabBtn").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.tab === "home") goDash();
      if (b.dataset.tab === "manual") goManual();
      if (b.dataset.tab === "photos") goAlbum();
      if (b.dataset.tab === "report") {
        reportItemId = null; // 項目ページから来た時の印は、タブから開き直した時には持ち越さない
        goReport();
      }
    })
  );

  // 写真がブラウザの判断で消されないよう永続化を要求（ホーム画面追加時は通常許可される）
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // 前の版で小文字のまま登録した工事番号を、大文字にそろえておく
  getSites().then(async (list) => {
    for (const x of list) {
      if (x.koujiNo && x.koujiNo !== normKoujiNo(x.koujiNo)) {
        x.koujiNo = normKoujiNo(x.koujiNo);
        await dbPut("sites", x);
      }
    }
  });
  loadManualMeta().then(async () => {
    await loadTebikiMeta().catch((e) => console.warn("手引書を読めませんでした", e));
    await migrateSendPicks();
    goDash();
    if (await checkPendingShot()) return;
    if (tourShouldStart()) startTour();
  });
}

init();
