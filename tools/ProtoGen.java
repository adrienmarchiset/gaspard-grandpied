import com.android.aapt.ConfigurationOuterClass.Configuration;
import com.android.aapt.Resources.*;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.lang.String;

/** Écrit le manifeste et la table de ressources au format protobuf (aapt2) pour un bundle AAB.
 *  Usage : ProtoGen <manifest.txt> <package> <outDir> */
public class ProtoGen {
    static final String NS = "http://schemas.android.com/apk/res/android";
    static final Map<String, Integer> IDS = new HashMap<>();
    static {
        IDS.put("theme", 0x01010000); IDS.put("label", 0x01010001); IDS.put("icon", 0x01010002);
        IDS.put("name", 0x01010003); IDS.put("exported", 0x01010010); IDS.put("screenOrientation", 0x0101001E);
        IDS.put("configChanges", 0x0101001F); IDS.put("launchMode", 0x0101001D); IDS.put("minSdkVersion", 0x0101020C);
        IDS.put("versionCode", 0x0101021B); IDS.put("versionName", 0x0101021C); IDS.put("targetSdkVersion", 0x01010270);
        IDS.put("hardwareAccelerated", 0x010102D3);
    }

    public static void main(String[] a) throws Exception {
        List<String> lines = Files.readAllLines(Paths.get(a[0]));
        Deque<XmlElement.Builder> st = new ArrayDeque<>();
        XmlElement.Builder root = null;
        for (String ln : lines) {
            if (ln.isEmpty()) continue;
            String[] f = ln.split("\t", -1);
            if (f[0].equals("S")) {
                XmlElement.Builder e = XmlElement.newBuilder().setName(f[1]);
                if (root == null) { root = e; e.addNamespaceDeclaration(XmlNamespace.newBuilder().setPrefix("android").setUri(NS)); }
                st.push(e);
            } else if (f[0].equals("E")) {
                XmlElement.Builder e = st.pop();
                if (!st.isEmpty()) st.peek().addChild(XmlNode.newBuilder().setElement(e));
            } else {
                boolean android = f[1].equals("1");
                String name = f[2], type = f[3], val = f[4];
                XmlAttribute.Builder at = XmlAttribute.newBuilder().setName(name);
                if (android) { at.setNamespaceUri(NS).setResourceId(IDS.get(name)); }
                switch (type) {
                    case "str": at.setValue(val); break;
                    case "int": at.setValue(val).setCompiledItem(Item.newBuilder().setPrim(Primitive.newBuilder().setIntDecimalValue(Integer.parseInt(val)))); break;
                    case "hex": { int v = (int) Long.parseLong(val.substring(2), 16);
                        at.setValue(val).setCompiledItem(Item.newBuilder().setPrim(Primitive.newBuilder().setIntHexadecimalValue(v))); break; }
                    case "bool": { boolean b = !val.equals("0");
                        at.setValue(b ? "true" : "false").setCompiledItem(Item.newBuilder().setPrim(Primitive.newBuilder().setBooleanValue(b))); break; }
                    case "ref": { int id = (int) Long.parseLong(val.substring(2), 16);
                        String rn = id == 0x7f010000 ? "drawable/icon" : "android:style/Theme.Black.NoTitleBar.Fullscreen";
                        at.setValue("@" + rn).setCompiledItem(Item.newBuilder().setRef(Reference.newBuilder().setId(id).setName(rn))); break; }
                }
                st.peek().addAttribute(at);
            }
        }
        File out = new File(a[2]); out.mkdirs();
        try (OutputStream o = new FileOutputStream(new File(out, "AndroidManifest.xml"))) {
            XmlNode.newBuilder().setElement(root).build().writeTo(o);
        }
        ResourceTable rt = ResourceTable.newBuilder()
            .addPackage(com.android.aapt.Resources.Package.newBuilder()
                .setPackageId(PackageId.newBuilder().setId(0x7f)).setPackageName(a[1])
                .addType(Type.newBuilder().setTypeId(TypeId.newBuilder().setId(1)).setName("drawable")
                    .addEntry(Entry.newBuilder().setEntryId(EntryId.newBuilder().setId(0)).setName("icon")
                        .setVisibility(Visibility.newBuilder().setLevel(Visibility.Level.PUBLIC))
                        .addConfigValue(ConfigValue.newBuilder().setConfig(Configuration.getDefaultInstance())
                            .setValue(Value.newBuilder().setItem(Item.newBuilder().setFile(
                                FileReference.newBuilder().setPath("res/drawable/icon.png").setType(FileReference.Type.PNG))))))))
            .build();
        try (OutputStream o = new FileOutputStream(new File(out, "resources.pb"))) { rt.writeTo(o); }
        System.out.println("proto ok");
    }
}
