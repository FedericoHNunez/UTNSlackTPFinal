import { useContext } from "react";
import { ChannelHeader } from "../../Components/Channel/ChannelHeader/ChannelHeader.jsx";
import { ChannelList } from "../../Components/Channel/ChannelList/ChannelList.jsx";
import { MembersList } from "../../Components/Channel/MembersList/MembersList.jsx";
import { SpinnerLoading } from "../../Components/Ui/SpinnerLoading/SpinnerLoading.jsx";
import { ChannelContext } from "../../Context/ChannelContext/ChannelContext.jsx";

export const ChannelScreen = () => {
    const { get_channel_loading } = useContext(ChannelContext);

    if (get_channel_loading) {
        return <SpinnerLoading text="Cargando canales..." fullScreen={true} variant="dark" />;
    }

    return (
        <div>
            <ChannelHeader />
            <ChannelList />
            <MembersList />
        </div>
    );
};
